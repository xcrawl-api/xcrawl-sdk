import type { ScrapeOptions, ScrapeResponse, ScrapeAsyncResponse } from '../types'
import { HttpClient } from '../utils/httpClient'
import { ensureValidScrapeOptions } from '../utils/validation'
import { withDefaultProxyLocation } from '../utils/requestDefaults'
import { throwForBadResponse, normalizeAxiosError } from '../utils/errorHandler'

export async function scrape(
    http: HttpClient,
    url: string,
    options?: ScrapeOptions
): Promise<ScrapeResponse | ScrapeAsyncResponse> {
    // Validate options parameter
    ensureValidScrapeOptions(options)

    try {
        // Merge url and options as request body
        const requestBody = {
            url,
            ...withDefaultProxyLocation(options)
        }

        const res = await http.post<ScrapeResponse | ScrapeAsyncResponse>('/v1/scrape', requestBody as any)

        if (res.status !== 200) {
            throwForBadResponse(res, 'scrape')
        }

        return res.data
    } catch (err: any) {
        if (err?.isAxiosError) {
            return normalizeAxiosError(err, 'scrape')
        }
        throw err
    }
}
