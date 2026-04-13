import type { HttpClient } from '../utils/httpClient'
import type { BalanceResponse } from '../types'
import { throwForBadResponse, normalizeAxiosError } from '../utils/errorHandler'

interface RawBalanceResponse {
    uid?: unknown
    username?: unknown
    credits?: unknown
    concurrent?: unknown
    expire_at?: unknown
}

function toNumber(value: unknown): number {
    return typeof value === 'number' && Number.isFinite(value) ? value : 0
}

function toStringValue(value: unknown): string | null {
    return typeof value === 'string' && value.length > 0 ? value : null
}

function toExpireAtUtc(value: unknown): string | null {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
        return null
    }

    return new Date(value * 1000).toISOString()
}

function mapBalance(body: RawBalanceResponse): BalanceResponse {
    const expireAt = toNumber(body.expire_at)

    return {
        uid: toStringValue(body.uid),
        username: toStringValue(body.username),
        credits: toNumber(body.credits),
        concurrent: toNumber(body.concurrent),
        expire_at: expireAt,
        expire_at_utc: expireAt > 0 ? toExpireAtUtc(expireAt) : null,
    }
}

export async function getBalance(http: HttpClient): Promise<BalanceResponse> {
    try {
        const res = await http.get<RawBalanceResponse>('/v1/credits/balance')
        if (res.status !== 200) {
            throwForBadResponse(res, 'get balance')
        }

        return mapBalance(res.data)
    } catch (err: any) {
        if (err?.isAxiosError) {
            return normalizeAxiosError(err, 'get balance')
        }
        throw err
    }
}
