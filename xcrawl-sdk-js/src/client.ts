import { HttpClient } from './utils/httpClient'
import { XcrawlError } from './errors'
import { scrape as scrapeMethod } from './methods/scrape'
import { getJobResult as getJobResultMethod, waitForJob as waitForJobMethod } from './methods/job'
import { search as searchMethod } from './methods/search'
import { map as mapMethod } from './methods/map'
import { crawl as crawlMethod, getCrawlStatus as getCrawlStatusMethod } from './methods/crawl'
import { getBalance as getBalanceMethod } from './methods/balance'
import type {
    ScrapeOptions,
    ScrapeResponse,
    ScrapeAsyncResponse,
    JobStatusResponse,
    SearchOptions,
    SearchResponse,
    MapOptions,
    MapResponse,
    CrawlOptions,
    CrawlResponse,
    CrawlStatusResponse,
    BalanceResponse
} from './types'
import { validateURL } from './utils/validation'

export interface XcrawlClientOptions {
    /** API key (required) */
    apiKey: string
    /** API base URL (optional, default: https://run.xcrawl.com) */
    apiUrl?: string
    /** Request timeout in seconds, default 60 */
    timeout?: number
    /** Maximum retry attempts, default 3 */
    maxRetries?: number
    /** Retry backoff factor, default 0.5 */
    backoffFactor?: number
}

/**
 * XCrawl SDK Client
 *
 * @example
 * ```typescript
 * import { XcrawlClient } from '@xcrawl/xcrawl'
 *
 * const client = new XcrawlClient({
 *   apiKey: 'your-api-key',
 *   maxRetries: 3,
 *   timeout: 60
 * })
 * ```
 */
export class XcrawlClient {
    private readonly http: HttpClient

    /**
     * Create XCrawl client instance
     * @param options Client configuration options
     */
    constructor(options: XcrawlClientOptions) {
        const apiKey = options.apiKey ?? process.env.XCRAWL_API_KEY ?? ''
        const apiUrl = (options.apiUrl ?? process.env.XCRAWL_API_URL ?? 'https://run.xcrawl.com').replace(/\/$/, '')

        if (!apiKey) {
            throw new XcrawlError(
                'INVALID_CONFIG',
                'API key is required. Set XCRAWL_API_KEY env or pass apiKey in options.'
            )
        }

        this.http = new HttpClient({
            apiKey,
            apiUrl,
            timeout: options.timeout,
            maxRetries: options.maxRetries,
            backoffFactor: options.backoffFactor,
        })
    }

    /**
     * Scrape web page content
     * @param url Target URL
     * @param options Scrape configuration options (optional)
     * @returns ScrapeResponse in sync mode, ScrapeAsyncResponse in async mode
     * @example
     * ```typescript
     * // Specify formats to get content
     * const result = await client.scrape('https://example.com', {
     *   output: { formats: ['markdown'] }
     * })
     * console.log(result.data.markdown)
     *
     * // Multiple formats
     * const result = await client.scrape('https://example.com', {
     *   mode: 'sync',
     *   output: { formats: ['markdown', 'html', 'links'] }
     * })
     * console.log(result.data.markdown)
     *
     * // Async mode
     * const job = await client.scrape('https://example.com', {
     *   mode: 'async'
     * })
     * const result = await client.waitForJob(job.scrape_id)
     * ```
     */
    async scrape(url: string, options?: ScrapeOptions): Promise<ScrapeResponse | ScrapeAsyncResponse> {
        // Validate URL
        validateURL(url)

        return scrapeMethod(this.http, url, options)
    }

    /**
     * Get async job result
     * @param jobId Job ID (scrape_id)
     * @returns Job status and result
     * @example
     * ```typescript
     * const status = await client.getJobResult('job-id-123')
     * if (status.status === 'completed') {
     *   console.log(status.data)
     * }
     * ```
     */
    async getJobResult(jobId: string): Promise<JobStatusResponse> {
        return getJobResultMethod(this.http, jobId)
    }

    /**
     * Poll and wait for async job completion
     *
     * Smart logic: Only timeout → auto-calc maxAttempts | timeout+maxAttempts → auto-calc interval | All three → timeout ignored
     *
     * @param jobId Job ID (scrape_id)
     * @param options Polling configuration
     * @returns Completed job result
     * @example
     * ```typescript
     * // Simple: only timeout
     * const result = await client.waitForJob('job-id', { timeout: 60 })
     *
     * // All parameters (timeout ignored if all three provided)
     * const result = await client.waitForJob('job-id', {
     *   interval: 2000, maxAttempts: 30, timeout: 60
     * })
     * ```
     */
    async waitForJob(
        jobId: string,
        options: {
            /** Polling interval (milliseconds), default 2000 */
            interval?: number
            /** Maximum attempts, default 30 */
            maxAttempts?: number
            /** Total timeout (seconds), optional */
            timeout?: number
        } = {}
    ): Promise<JobStatusResponse> {
        return waitForJobMethod(this.http, jobId, options)
    }

    /**
     * Execute Google search
     * @param options Search configuration options
     * @returns Search results
     * @example
     * ```typescript
     * // Basic search
     * const result = await client.search({
     *   query: 'web scraping',
     *   limit: 10
     * })
     * console.log(result.data)
     *
     * // With location and language
     * const result = await client.search({
     *   query: 'python tutorials',
     *   location: 'United States',
     *   language: 'en',
     *   limit: 20
     * })
     * console.log(result.data.credits_used)
     * ```
     */
    async search(options: SearchOptions): Promise<SearchResponse> {
        return searchMethod(this.http, options)
    }

    /**
     * Get credit package status for the current API key
     * @returns Balance information for the current API key
     * @example
     * ```typescript
     * const balance = await client.getBalance()
     * console.log(balance.credits)
     * ```
     */
    async getBalance(): Promise<BalanceResponse> {
        return getBalanceMethod(this.http)
    }

    /**
     * Get all URLs from website (sitemap)
     * @param url Website URL
     * @param options Map configuration options (optional)
     * @returns List of website URLs
     * @example
     * ```typescript
     * // Basic usage
     * const result = await client.map('https://example.com')
     *
     * // With filter and limit
     * const result = await client.map('https://example.com', {
     *   filter: '.*\\\\.html$',
     *   limit: 1000,
     *   include_subdomains: true
     * })
     * ```
     */
    async map(url: string, options?: Omit<MapOptions, 'url'>): Promise<MapResponse> {
        validateURL(url)
        return mapMethod(this.http, url, options)
    }

    /**
     * Batch crawl website pages (async)
     * @param url Crawl start URL
     * @param options Crawl configuration options (optional)
     * @returns Crawl job response
     * @example
     * ```typescript
     * // Basic usage
     * const job = await client.crawl('https://example.com')
     * const result = await client.getCrawlStatus(job.crawl_id)
     *
     * // With crawler configuration
     * const job = await client.crawl('https://example.com', {
     *   crawler: {
     *     limit: 100,
     *     max_depth: 3,
     *     include: ['.*\\\\.html$'],
     *     exclude: ['.*\\/admin\\/.*']
     *   },
     *   output: {
     *     formats: ['markdown', 'links']
     *   }
     * })
     * ```
     */
    async crawl(url: string, options?: Omit<CrawlOptions, 'url'>): Promise<CrawlResponse> {
        validateURL(url)
        return crawlMethod(this.http, url, options)
    }

    /**
     * Get crawl job status
     * @param crawlId Crawl job ID
     * @returns Crawl job status and result
     * @example
     * ```typescript
     * const status = await client.getCrawlStatus('crawl-id-123')
     * if (status.status === 'completed') {
     *   console.log(status.data)
     * }
     * ```
     */
    async getCrawlStatus(crawlId: string): Promise<CrawlStatusResponse> {
        return getCrawlStatusMethod(this.http, crawlId)
    }
}
