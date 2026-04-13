import type { HttpClient } from '../utils/httpClient'
import type { CrawlOptions, CrawlResponse, CrawlStatusResponse } from '../types'
import { withDefaultProxyLocation } from '../utils/requestDefaults'
import { ensureValidCrawlOptions, validateCrawlId } from '../utils/validation'
import { throwForBadResponse, normalizeAxiosError } from '../utils/errorHandler'

/**
 * Execute crawl request (async)
 * @param http HTTP client instance
 * @param url Crawl start URL
 * @param options Crawl options
 * @returns Crawl response
 */
export async function crawl(
    http: HttpClient,
    url: string,
    options?: Omit<CrawlOptions, 'url'>
): Promise<CrawlResponse> {
    const crawlOptions: CrawlOptions = { url, ...withDefaultProxyLocation(options) }
    ensureValidCrawlOptions(crawlOptions)

    try {
        const res = await http.post<CrawlResponse>('/v1/crawl', crawlOptions)
        if (res.status !== 200) {
            throwForBadResponse(res, 'crawl')
        }
        return res.data
    } catch (err: any) {
        if (err?.isAxiosError) {
            return normalizeAxiosError(err, 'crawl')
        }
        throw err
    }
}

/**
 * Get crawl job status
 * @param http HTTP client instance
 * @param crawlId Crawl job ID
 * @returns Crawl status response
 */
export async function getCrawlStatus(
    http: HttpClient,
    crawlId: string
): Promise<CrawlStatusResponse> {
    validateCrawlId(crawlId)

    try {
        const res = await http.get<CrawlStatusResponse>(`/v1/crawl/${crawlId}`)
        if (res.status !== 200) {
            throwForBadResponse(res, 'getCrawlStatus')
        }
        return res.data
    } catch (err: any) {
        if (err?.isAxiosError) {
            return normalizeAxiosError(err, 'getCrawlStatus')
        }
        throw err
    }
}
