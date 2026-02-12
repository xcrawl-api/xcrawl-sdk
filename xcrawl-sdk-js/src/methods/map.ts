import type { HttpClient } from '../utils/httpClient'
import type { MapOptions, MapResponse } from '../types'
import { ensureValidMapOptions } from '../utils/validation'
import { throwForBadResponse, normalizeAxiosError } from '../utils/errorHandler'

/**
 * Execute sitemap request
 * @param http HTTP client instance
 * @param url Site URL
 * @param options Map options
 * @returns Map response
 */
export async function map(
    http: HttpClient,
    url: string,
    options?: Omit<MapOptions, 'url'>
): Promise<MapResponse> {
    const mapOptions: MapOptions = { url, ...options }
    ensureValidMapOptions(mapOptions)

    try {
        const res = await http.post<MapResponse>('/v1/map', mapOptions)
        if (res.status !== 200) {
            throwForBadResponse(res, 'map')
        }
        return res.data
    } catch (err: any) {
        if (err?.isAxiosError) {
            return normalizeAxiosError(err, 'map')
        }
        throw err
    }
}