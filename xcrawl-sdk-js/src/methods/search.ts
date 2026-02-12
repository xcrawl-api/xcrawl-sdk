import type { HttpClient } from '../utils/httpClient'
import type { SearchOptions, SearchResponse } from '../types'
import { ensureValidSearchOptions } from '../utils/validation'
import { throwForBadResponse, normalizeAxiosError } from '../utils/errorHandler'

/**
 * Execute search request
 * @param http HTTP client instance
 * @param options Search options
 * @returns Search response
 */
export async function search(
    http: HttpClient,
    options: SearchOptions
): Promise<SearchResponse> {
    ensureValidSearchOptions(options)

    try {
        const res = await http.post<SearchResponse>('/v1/search', options)
        if (res.status !== 200) {
            throwForBadResponse(res, 'search')
        }
        return res.data
    } catch (err: any) {
        if (err?.isAxiosError) {
            return normalizeAxiosError(err, 'search')
        }
        throw err
    }
}
