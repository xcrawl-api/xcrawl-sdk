/**
 * XCrawl JS/TS SDK — Official Node.js SDK for XCrawl API
 */

// Export main client
export { XcrawlClient, type XcrawlClientOptions } from './client'

// Export all types
export type {
    // Common configuration types
    ProxyConfig,
    RequestConfig,
    ViewportConfig,
    JsRenderConfig,
    JsonConfig,
    OutputFormat,
    OutputConfig,
    WebhookEvent,
    WebhookConfig,
    CreditsDetail,
    // Scrape API types
    ScrapeOptions,
    Metadata,
    ScrapeData,
    ScrapeResponse,
    ScrapeAsyncResponse,
    JobStatusResponse,
    // Search API types
    SerpOptions,
    SearchOptions,
    SearchData,
    SearchResponse,
    // Map API types
    MapOptions,
    MapData,
    MapResponse,
    // Crawl API types
    CrawlerConfig,
    CrawlOptions,
    CrawlResponse,
    CrawlPageData,
    CrawlStatusResponse,
    // Legacy compatibility types
    BalanceResponse,
    OrderResponse
} from './types'

// Export error classes
export { XcrawlError, JobTimeoutError } from './errors'

// Default export
export { XcrawlClient as default } from './client'
