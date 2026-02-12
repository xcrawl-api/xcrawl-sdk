import { type AxiosError, type AxiosResponse } from 'axios'
import { XcrawlError, JobTimeoutError } from '../errors'

export function throwForBadResponse(resp: AxiosResponse, action: string): never {
    const status = resp.status
    const body = resp.data || {}
    const msg = body?.message || body?.error || `Request failed (${status}) while trying to ${action}`
    const code = body?.code || 'REQUEST_FAILED'
    const requestId = body?.request_id

    throw new XcrawlError(code, msg, status, requestId)
}

export function normalizeAxiosError(err: AxiosError, action: string): never {
    const status = err.response?.status
    const body: any = err.response?.data
    const message = body?.message || body?.error || err.message || `Request failed${status ? ` (${status})` : ''} while trying to ${action}`
    const code = (body?.code as string) || err.code || 'REQUEST_FAILED'
    const requestId = body?.request_id

    throw new XcrawlError(code, message, status, requestId)
}

export function isRetryableError(err: any): boolean {
    // JobTimeoutError should not be retried
    if (err instanceof JobTimeoutError) {
        return false
    }

    // For XcrawlError, determine based on status code
    if (err instanceof XcrawlError || (err && typeof err === 'object' && 'status' in err)) {
        const status = err.status
        // Don't retry 4xx errors (client errors)
        if (status && status >= 400 && status < 500) {
            return false
        }
        // Retry 5xx errors (server errors)
        if (status && status >= 500) {
            return true
        }
    }

    // Retry network errors (no response)
    if (err?.isAxiosError && !err.response) {
        return true
    }

    // Retry timeout errors
    if (err?.code === 'ECONNABORTED' || err?.message?.includes('timeout')) {
        return true
    }

    // Default: retry unknown errors (safer)
    return true
}