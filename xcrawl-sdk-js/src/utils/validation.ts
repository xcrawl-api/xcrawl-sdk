import { z } from 'zod'
import { XcrawlError } from '../errors'
import type { ScrapeOptions, SearchOptions, MapOptions, CrawlOptions } from '../types'

// Validate URL format
export function validateURL(url: string): void {
    if (!url || typeof url !== 'string' || url.trim() === '') {
        throw new XcrawlError('INVALID_PARAMS', 'url is required and must be a non-empty string')
    }

    try {
        const urlObj = new URL(url)
        if (urlObj.protocol !== 'http:' && urlObj.protocol !== 'https:') {
            throw new XcrawlError(
                'INVALID_PARAMS',
                `url must use http or https protocol, got: ${urlObj.protocol}`
            )
        }
    } catch (error: any) {
        if (error instanceof XcrawlError) {
            throw error
        }
        throw new XcrawlError(
            'INVALID_PARAMS',
            `Invalid URL format: "${url}". URL must be a complete HTTP/HTTPS address (e.g., "https://example.com")`
        )
    }
}

// Validate Scrape options
export function ensureValidScrapeOptions(options?: ScrapeOptions): void {
    // If no options, skip validation
    if (!options) {
        return
    }

    if (typeof options !== 'object') {
        throw new XcrawlError('INVALID_PARAMS', 'options must be an object')
    }

    // Validate mode
    if (options.mode && !['sync', 'async'].includes(options.mode)) {
        throw new XcrawlError('INVALID_PARAMS', `mode must be "sync" or "async", got: "${options.mode}"`)
    }

    // Validate proxy
    if (options.proxy) {
        if (options.proxy.location && typeof options.proxy.location !== 'string') {
            throw new XcrawlError('INVALID_PARAMS', 'proxy.location must be a string')
        }
        if (options.proxy.location && options.proxy.location.length !== 2) {
            throw new XcrawlError(
                'INVALID_PARAMS',
                `proxy.location must be a 2-letter ISO-3166-1 alpha-2 country code (e.g., "US", "JP"), got: "${options.proxy.location}"`
            )
        }
        if (options.proxy.sticky_session && typeof options.proxy.sticky_session !== 'string') {
            throw new XcrawlError('INVALID_PARAMS', 'proxy.sticky_session must be a string')
        }
    }

    // Validate request
    if (options.request) {
        const { device, locale, cookies, headers, only_main_content, block_ads, skip_tls_verification } = options.request

        if (device && !['desktop', 'mobile'].includes(device)) {
            throw new XcrawlError('INVALID_PARAMS', `request.device must be "desktop" or "mobile", got: "${device}"`)
        }

        if (locale && typeof locale !== 'string') {
            throw new XcrawlError('INVALID_PARAMS', 'request.locale must be a string')
        }

        if (cookies && typeof cookies !== 'object') {
            throw new XcrawlError('INVALID_PARAMS', 'request.cookies must be an object')
        }

        if (headers && typeof headers !== 'object') {
            throw new XcrawlError('INVALID_PARAMS', 'request.headers must be an object')
        }

        const booleanFields = ['only_main_content', 'block_ads', 'skip_tls_verification']
        for (const field of booleanFields) {
            const value = options.request[field as keyof typeof options.request]
            if (value !== undefined && typeof value !== 'boolean') {
                throw new XcrawlError('INVALID_PARAMS', `request.${field} must be a boolean, got: ${typeof value}`)
            }
        }
    }

    // Validate js_render
    if (options.js_render) {
        const { enabled, wait_until, viewport } = options.js_render

        if (enabled !== undefined && typeof enabled !== 'boolean') {
            throw new XcrawlError('INVALID_PARAMS', `js_render.enabled must be a boolean, got: ${typeof enabled}`)
        }

        if (wait_until) {
            const validValues = ['load', 'domcontentloaded', 'networkidle']
            if (!validValues.includes(wait_until)) {
                throw new XcrawlError(
                    'INVALID_PARAMS',
                    `js_render.wait_until must be one of: ${validValues.join(', ')}, got: "${wait_until}"`
                )
            }
        }

        if (viewport) {
            if (viewport.width !== undefined && (typeof viewport.width !== 'number' || viewport.width <= 0)) {
                throw new XcrawlError('INVALID_PARAMS', `js_render.viewport.width must be a positive number, got: ${viewport.width}`)
            }
            if (viewport.height !== undefined && (typeof viewport.height !== 'number' || viewport.height <= 0)) {
                throw new XcrawlError('INVALID_PARAMS', `js_render.viewport.height must be a positive number, got: ${viewport.height}`)
            }
        }
    }

    // Validate output
    if (options.output) {
        const { formats, screenshot, json } = options.output

        if (formats) {
            if (!Array.isArray(formats)) {
                throw new XcrawlError('INVALID_PARAMS', 'output.formats must be an array')
            }

            const validFormats = ['html', 'raw_html', 'markdown', 'links', 'summary', 'screenshot', 'json']
            for (const format of formats) {
                if (!validFormats.includes(format)) {
                    throw new XcrawlError(
                        'INVALID_PARAMS',
                        `Invalid output format: "${format}". Valid formats are: ${validFormats.join(', ')}`
                    )
                }
            }
        }

        if (screenshot && !['full_page', 'viewport'].includes(screenshot)) {
            throw new XcrawlError('INVALID_PARAMS', `output.screenshot must be "full_page" or "viewport", got: "${screenshot}"`)
        }

        if (json) {
            if (json.prompt && typeof json.prompt !== 'string') {
                throw new XcrawlError('INVALID_PARAMS', 'output.json.prompt must be a string')
            }
            if (json.json_schema && typeof json.json_schema !== 'object') {
                throw new XcrawlError('INVALID_PARAMS', 'output.json.json_schema must be an object')
            }
        }
    }

    // Validate webhook
    if (options.webhook) {
        const { url, headers, events } = options.webhook

        if (url) {
            if (typeof url !== 'string') {
                throw new XcrawlError('INVALID_PARAMS', 'webhook.url must be a string')
            }

            try {
                const urlObj = new URL(url)
                if (urlObj.protocol !== 'http:' && urlObj.protocol !== 'https:') {
                    throw new XcrawlError('INVALID_PARAMS', `webhook.url must use http or https protocol, got: ${urlObj.protocol}`)
                }
            } catch (error: any) {
                if (error instanceof XcrawlError) {
                    throw error
                }
                throw new XcrawlError('INVALID_PARAMS', `Invalid webhook.url format: "${url}"`)
            }
        }

        if (headers && typeof headers !== 'object') {
            throw new XcrawlError('INVALID_PARAMS', 'webhook.headers must be an object')
        }

        if (events) {
            if (!Array.isArray(events)) {
                throw new XcrawlError('INVALID_PARAMS', 'webhook.events must be an array')
            }

            const validEvents = ['started', 'completed', 'failed']
            for (const event of events) {
                if (!validEvents.includes(event)) {
                    throw new XcrawlError(
                        'INVALID_PARAMS',
                        `Invalid webhook event: "${event}". Valid events are: ${validEvents.join(', ')}`
                    )
                }
            }
        }
    }
}

// Validate Job ID
export function validateJobId(jobId: string): void {
    if (!jobId || typeof jobId !== 'string' || jobId.trim() === '') {
        throw new XcrawlError('INVALID_PARAMS', 'jobId is required and must be a non-empty string')
    }
}

// Validate Crawl ID
export function validateCrawlId(crawlId: string): void {
    if (!crawlId || typeof crawlId !== 'string' || crawlId.trim() === '') {
        throw new XcrawlError('INVALID_PARAMS', 'crawlId is required and must be a non-empty string')
    }
}

// Validate Search options
export function ensureValidSearchOptions(options: SearchOptions): void {
    if (!options || typeof options !== 'object') {
        throw new XcrawlError('INVALID_PARAMS', 'options must be an object')
    }

    // query is required
    if (!options.query || typeof options.query !== 'string' || options.query.trim() === '') {
        throw new XcrawlError('INVALID_PARAMS', 'query is required and must be a non-empty string')
    }

    // Validate location
    if (options.location !== undefined && typeof options.location !== 'string') {
        throw new XcrawlError('INVALID_PARAMS', 'location must be a string')
    }

    // Validate language
    if (options.language !== undefined && typeof options.language !== 'string') {
        throw new XcrawlError('INVALID_PARAMS', 'language must be a string')
    }

    // Validate limit
    if (options.limit !== undefined) {
        if (
            typeof options.limit !== 'number' ||
            !Number.isInteger(options.limit) ||
            options.limit < 1 ||
            options.limit > 100
        ) {
            throw new XcrawlError('INVALID_PARAMS', 'limit must be an integer between 1 and 100')
        }
    }

    // Validate serp_options
    if (options.serp_options) {
        if (typeof options.serp_options !== 'object') {
            throw new XcrawlError('INVALID_PARAMS', 'serp_options must be an object')
        }

        const serpOpts = options.serp_options

        // Validate numeric parameters
        if (
            serpOpts.safe !== undefined &&
            (typeof serpOpts.safe !== 'number' || !Number.isInteger(serpOpts.safe) || ![1, 2].includes(serpOpts.safe))
        ) {
            throw new XcrawlError('INVALID_PARAMS', 'serp_options.safe must be 1 or 2')
        }

        if (
            serpOpts.start !== undefined &&
            (typeof serpOpts.start !== 'number' || !Number.isInteger(serpOpts.start) || serpOpts.start < 0)
        ) {
            throw new XcrawlError('INVALID_PARAMS', 'serp_options.start must be a non-negative integer')
        }

        if (
            serpOpts.num !== undefined &&
            (typeof serpOpts.num !== 'number' || !Number.isInteger(serpOpts.num) || serpOpts.num < 1 || serpOpts.num > 100)
        ) {
            throw new XcrawlError('INVALID_PARAMS', 'serp_options.num must be an integer between 1 and 100')
        }

        // Validate boolean parameters
        const booleanFields = ['nfpr', 'filter', 'no_cache']
        for (const field of booleanFields) {
            const value = serpOpts[field as keyof typeof serpOpts]
            if (value !== undefined && typeof value !== 'boolean') {
                throw new XcrawlError('INVALID_PARAMS', `serp_options.${field} must be a boolean`)
            }
        }
    }
}

// Validate Map options
export function ensureValidMapOptions(options: MapOptions): void {
    if (!options || typeof options !== 'object') {
        throw new XcrawlError('INVALID_PARAMS', 'options must be an object')
    }

    // url is required
    if (!options.url) {
        throw new XcrawlError('INVALID_PARAMS', 'url is required')
    }
    validateURL(options.url)

    // Validate filter (regex string)
    if (options.filter !== undefined) {
        if (typeof options.filter !== 'string') {
            throw new XcrawlError('INVALID_PARAMS', 'filter must be a string (regex pattern)')
        }
        try {
            new RegExp(options.filter)
        } catch (error) {
            throw new XcrawlError('INVALID_PARAMS', `filter must be a valid regex pattern: ${error}`)
        }
    }

    // Validate limit
    if (options.limit !== undefined) {
        if (
            typeof options.limit !== 'number' ||
            !Number.isInteger(options.limit) ||
            options.limit < 1 ||
            options.limit > 100000
        ) {
            throw new XcrawlError('INVALID_PARAMS', 'limit must be an integer between 1 and 100000')
        }
    }

    // Validate boolean parameters
    const booleanFields = ['include_subdomains', 'ignore_query_parameters']
    for (const field of booleanFields) {
        const value = options[field as keyof typeof options]
        if (value !== undefined && typeof value !== 'boolean') {
            throw new XcrawlError('INVALID_PARAMS', `${field} must be a boolean`)
        }
    }
}

// Validate Crawl options
export function ensureValidCrawlOptions(options: CrawlOptions): void {
    if (!options || typeof options !== 'object') {
        throw new XcrawlError('INVALID_PARAMS', 'options must be an object')
    }

    // url is required
    if (!options.url) {
        throw new XcrawlError('INVALID_PARAMS', 'url is required')
    }
    validateURL(options.url)

    // Validate crawler configuration
    if (options.crawler) {
        const crawler = options.crawler

        if (typeof crawler !== 'object') {
            throw new XcrawlError('INVALID_PARAMS', 'crawler must be an object')
        }

        // Validate limit
        if (crawler.limit !== undefined) {
            if (
                typeof crawler.limit !== 'number' ||
                !Number.isInteger(crawler.limit) ||
                crawler.limit < 1
            ) {
                throw new XcrawlError('INVALID_PARAMS', 'crawler.limit must be a positive integer')
            }
        }

        // Validate include/exclude arrays
        const arrayFields = ['include', 'exclude']
        for (const field of arrayFields) {
            const value = crawler[field as keyof typeof crawler]
            if (value !== undefined) {
                if (!Array.isArray(value)) {
                    throw new XcrawlError('INVALID_PARAMS', `crawler.${field} must be an array`)
                }
                for (const pattern of value) {
                    if (typeof pattern !== 'string') {
                        throw new XcrawlError('INVALID_PARAMS', `crawler.${field} must be an array of strings`)
                    }
                }
            }
        }

        // Validate max_depth
        if (crawler.max_depth !== undefined) {
            if (
                typeof crawler.max_depth !== 'number' ||
                !Number.isInteger(crawler.max_depth) ||
                crawler.max_depth < 1
            ) {
                throw new XcrawlError('INVALID_PARAMS', 'crawler.max_depth must be a positive integer')
            }
        }

        // Validate boolean parameters
        const booleanFields = [
            'include_entire_domain',
            'include_subdomains',
            'include_external_links',
            'sitemaps'
        ]
        for (const field of booleanFields) {
            const value = crawler[field as keyof typeof crawler]
            if (value !== undefined && typeof value !== 'boolean') {
                throw new XcrawlError('INVALID_PARAMS', `crawler.${field} must be a boolean`)
            }
        }
    }

    // Validate other options (proxy, request, js_render, output, webhook)
    // These are the same as scrape options, can reuse validation logic
    if (options.proxy) {
        ensureValidScrapeOptions({ proxy: options.proxy })
    }
    if (options.request) {
        ensureValidScrapeOptions({ request: options.request })
    }
    if (options.js_render) {
        ensureValidScrapeOptions({ js_render: options.js_render })
    }
    if (options.output) {
        ensureValidScrapeOptions({ output: options.output })
    }
    if (options.webhook) {
        ensureValidScrapeOptions({ webhook: options.webhook })
    }
}
