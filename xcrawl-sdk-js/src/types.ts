// ==================== Request Types ====================

export interface ProxyConfig {
    location?: string
    sticky_session?: string
}

export interface RequestConfig {
    locale?: string
    device?: 'desktop' | 'mobile'
    cookies?: Record<string, string>
    headers?: Record<string, string>
    only_main_content?: boolean
    block_ads?: boolean
    skip_tls_verification?: boolean
}

export interface ViewportConfig {
    width?: number
    height?: number
}

export interface JsRenderConfig {
    enabled?: boolean
    wait_until?: 'load' | 'domcontentloaded' | 'networkidle'
    viewport?: ViewportConfig
}

export interface JsonConfig {
    prompt?: string
    json_schema?: object
}

export type OutputFormat = 'html' | 'raw_html' | 'markdown' | 'links' | 'summary' | 'screenshot' | 'json'

export interface OutputConfig {
    formats?: OutputFormat[]
    screenshot?: 'full_page' | 'viewport'
    json?: JsonConfig
}

export type WebhookEvent = 'started' | 'completed' | 'failed'

export interface WebhookConfig {
    url?: string
    headers?: Record<string, string>
    events?: WebhookEvent[]
}

export interface ScrapeOptions {
    mode?: 'sync' | 'async'
    proxy?: ProxyConfig
    request?: RequestConfig
    js_render?: JsRenderConfig
    output?: OutputConfig
    webhook?: WebhookConfig
}

// ==================== Response Types ====================

export interface CreditsDetail {
    base_cost?: number
    traffic_cost?: number
    json_extract_cost?: number
}

export interface Metadata {
    title?: string
    favicon?: string
    status_code?: number
    content_type?: string
    requested_url?: string
    final_url?: string
    proxy_location?: string
    proxy_sticky_session?: string
    description?: string
    keywords?: string
    author?: string
    viewport?: string
    [key: string]: any
}

export interface ScrapeData {
    html?: string
    raw_html?: string
    markdown?: string
    links?: string[]
    metadata?: Metadata
    screenshot?: string
    summary?: string
    json?: any
    traffic_bytes?: number
    credits_used?: number
    credits_detail?: CreditsDetail
}

export interface ScrapeResponse {
    scrape_id: string
    endpoint: string
    version: string
    status: 'completed' | 'failed'
    url: string
    data: ScrapeData
    started_at: string
    ended_at: string
    total_credits_used: number
}

export interface ScrapeAsyncResponse {
    scrape_id: string
    endpoint: string
    version: string
    status: 'pending'
}

export interface JobStatusResponse {
    scrape_id: string
    endpoint: string
    version: string
    status: 'pending' | 'crawling' | 'completed' | 'failed'
    url?: string
    data?: ScrapeData
    started_at?: string
    ended_at?: string
    message?: string
}

// ==================== Search API Types ====================

export interface SerpOptions {
    /** Search keyword (overrides top-level query) */
    q?: string
    /** Location parameter (overrides top-level location) */
    location?: string
    /** Encoded Location (takes precedence when mutually exclusive with location) */
    uule?: string
    /** Google domain */
    google_domain?: string
    /** Country code */
    gl?: string
    /** Language code (overrides top-level language) */
    hl?: string
    /** Multi-country restriction (e.g., countryFR|countryDE) */
    cr?: string
    /** Multi-language restriction (e.g., lang_fr|lang_de) */
    lr?: string
    /** Adult content filter level (1=Active, 2=Off) */
    safe?: number
    /** Disable spelling correction results */
    nfpr?: boolean
    /** Enable/disable result filtering (Similar/Omitted) */
    filter?: boolean
    /** Advanced search parameters (e.g., time, type) */
    tbs?: string
    /** Result offset (overrides start derived from page/limit) */
    start?: number
    /** Number of results (overrides top-level limit) */
    num?: number
    /** Google CID */
    ludocid?: string
    /** Additional Google Place ID */
    lsig?: string
    /** Google Knowledge Graph ID */
    kgmid?: string
    /** Cached Search Parameters ID */
    si?: string
    /** Element rendering parameter */
    ibp?: string
    /** Filter parameter string */
    uds?: string
    /** Disable cache */
    no_cache?: boolean
}

export interface SearchOptions {
    /** Search keyword */
    query: string
    /** Location (country/city/region name or ISO code, will attempt to match) */
    location?: string
    /** Search language (ISO 639-1) */
    language?: string
    /** Maximum number of results (1-100) */
    limit?: number
    /** Advanced Google SERP parameters */
    serp_options?: SerpOptions
}

export interface SearchData {
    ads?: any[]
    immersive_products?: any[]
    knowledge_graph?: Record<string, any>
    local_map?: Record<string, any>
    organic_results?: any[]
    pagination?: Record<string, any>
    related_questions?: any[]
    search_information?: Record<string, any>
    search_metadata?: Record<string, any>
    search_parameters?: Record<string, any>
    refine_this_search?: any[]
    credits_used?: number
    credits_detail?: CreditsDetail
}

export interface SearchResponse {
    search_id: string
    endpoint: string
    version: string
    status: 'completed'
    query: string
    data: SearchData
    started_at: string
    ended_at: string
    total_credits_used: number
}

// ==================== Map API Types ====================

export interface MapOptions {
    /** Site URL */
    url: string
    /** Regular expression, only return URLs matching the pattern */
    filter?: string
    /** Maximum number of URLs to crawl, max 100000 */
    limit?: number
    /** Whether to include subdomains */
    include_subdomains?: boolean
    /** Whether to ignore URLs with query parameters */
    ignore_query_parameters?: boolean
}

export interface MapData {
    links: string[]
    total_links?: number
    credits_used?: number
    credits_detail?: CreditsDetail
}

export interface MapResponse {
    map_id: string
    endpoint: string
    version: string
    status: 'completed'
    url: string
    data: MapData
    started_at: string
    ended_at: string
    total_credits_used: number
}

// ==================== Crawl API Types ====================

export interface CrawlerConfig {
    /** Maximum number of pages to crawl */
    limit?: number
    /** Only crawl URLs matching these rules (supports regex) */
    include?: string[]
    /** Exclude URLs matching these rules (supports regex) */
    exclude?: string[]
    /** Maximum crawl depth (from entry point) */
    max_depth?: number
    /** Whether to crawl entire domain instead of just subpaths */
    include_entire_domain?: boolean
    /** Whether to include subdomain links */
    include_subdomains?: boolean
    /** Whether to include external domain links */
    include_external_links?: boolean
    /** Whether to use site sitemap */
    sitemaps?: boolean
}

export interface CrawlOptions {
    /** Site entry URL */
    url: string
    /** Crawler configuration */
    crawler?: CrawlerConfig
    /** Proxy configuration */
    proxy?: ProxyConfig
    /** Request configuration */
    request?: RequestConfig
    /** JS rendering configuration */
    js_render?: JsRenderConfig
    /** Output configuration */
    output?: OutputConfig
    /** Async callback configuration */
    webhook?: WebhookConfig
}

export interface CrawlResponse {
    crawl_id: string
    endpoint: string
    version: string
    status: 'pending'
}

export interface CrawlPageData {
    url: string
    data: ScrapeData
}

export interface CrawlStatusResponse {
    crawl_id: string
    endpoint: string
    version: string
    status: 'pending' | 'crawling' | 'completed' | 'failed'
    url?: string
    data?: CrawlPageData[]
    started_at?: string
    ended_at?: string
    total_credits_used?: number
    message?: string
}

// ==================== Legacy Compatibility Types ====================

export interface BalanceResponse {
    balance: number
    currency: string
}

export interface OrderResponse {
    orderId: string
    status: string
}
