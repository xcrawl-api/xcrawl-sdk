import type { JobStatusResponse } from '../types'
import { HttpClient } from '../utils/httpClient'
import { validateJobId } from '../utils/validation'
import { throwForBadResponse, normalizeAxiosError, isRetryableError } from '../utils/errorHandler'
import { JobTimeoutError } from '../errors'

/**
 * Get async job result
 */
export async function getJobResult(http: HttpClient, jobId: string): Promise<JobStatusResponse> {
    validateJobId(jobId)

    try {
        const encodedJobId = encodeURIComponent(jobId)
        const res = await http.get<JobStatusResponse>(`/v1/scrape/${encodedJobId}`)

        if (res.status !== 200) {
            throwForBadResponse(res, 'get job result')
        }

        return res.data
    } catch (err: any) {
        if (err?.isAxiosError) {
            return normalizeAxiosError(err, 'get job result')
        }
        throw err
    }
}

/**
 * Poll and wait for async job completion
 *
 * Smart parameter handling:
 * - If only timeout provided: calculates maxAttempts from timeout/interval
 * - If timeout + maxAttempts provided: calculates interval
 * - If all three provided: timeout is ignored, uses interval + maxAttempts
 * - If only maxAttempts provided: uses maxAttempts without timeout
 */
export async function waitForJob(
    http: HttpClient,
    jobId: string,
    options: {
        interval?: number // Polling interval (milliseconds), default 2000
        maxAttempts?: number // Maximum attempts, default 30
        timeout?: number // Total timeout (seconds), optional
    } = {}
): Promise<JobStatusResponse> {
    validateJobId(jobId)

    let interval = options.interval
    let maxAttempts = options.maxAttempts
    let timeout = options.timeout
    let totalTimeoutMs: number | undefined

    // Smart parameter handling
    if (interval && maxAttempts && timeout) {
        // Priority 1: All three provided → timeout is ignored
        totalTimeoutMs = undefined
    } else if (timeout && !maxAttempts && !interval) {
        // Priority 2: Only timeout → calculate maxAttempts with default interval
        interval = 2000
        maxAttempts = Math.ceil((timeout * 1000) / interval)
        totalTimeoutMs = timeout * 1000
    } else if (timeout && !maxAttempts && interval) {
        // Priority 2b: timeout + interval → calculate maxAttempts
        maxAttempts = Math.ceil((timeout * 1000) / interval)
        totalTimeoutMs = timeout * 1000
    } else if (timeout && maxAttempts && !interval) {
        // Priority 3: timeout + maxAttempts → calculate interval
        interval = Math.floor((timeout * 1000) / maxAttempts)
        totalTimeoutMs = timeout * 1000
    } else {
        // Priority 4: Use defaults or provided values
        interval = interval ?? 2000
        maxAttempts = maxAttempts ?? 30
        totalTimeoutMs = timeout ? timeout * 1000 : undefined
    }

    const startTime = Date.now()

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        // Check total timeout
        if (totalTimeoutMs && Date.now() - startTime > totalTimeoutMs) {
            throw new JobTimeoutError(jobId, timeout!)
        }

        try {
            const result = await getJobResult(http, jobId)

            // Job completed
            if (result.status === 'completed' || result.status === 'failed') {
                return result
            }

            // Continue waiting
            if (attempt < maxAttempts) {
                await new Promise(resolve => setTimeout(resolve, interval))
            }
        } catch (error: any) {
            const shouldRetry = isRetryableError(error)
            if (!shouldRetry || attempt === maxAttempts) {
                throw error
            }

            await new Promise(resolve => setTimeout(resolve, interval))
        }
    }

    throw new JobTimeoutError(jobId, (maxAttempts * interval) / 1000)
}
