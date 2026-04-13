# XCrawl Node SDK

XCrawl Node SDK provides an interface to the XCrawl API, including scraping, search, sitemap discovery, and site crawling.

## Table of Contents

- [Installation](#installation)
- [Quick Start](#quick-start)
- [Core APIs](#core-apis)
- [Configuration](#configuration)
- [Output Formats](#output-formats)
- [Error Handling](#error-handling)
- [TypeScript Support](#typescript-support)
- [Requirements](#requirements)
- [License](#license)

## Installation

```bash
npm install @xcrawl/xcrawl
```

## Quick Start

1. Get an API key from [xcrawl.com](https://xcrawl.com).
2. Set `XCRAWL_API_KEY` or pass `apiKey` directly.

```bash
export XCRAWL_API_KEY=your-api-key
```

```typescript
import { XcrawlClient } from '@xcrawl/xcrawl';

const client = new XcrawlClient();

// Sync scrape
const syncResult = await client.scrape('https://example.com', {
  output: { formats: ['markdown'] }
});
console.log(syncResult.data.markdown);

// Async scrape + auto polling
const job = await client.scrape('https://example.com', {
  mode: 'async',
  output: { formats: ['markdown', 'summary'] }
});
const result = await client.waitForJob(job.scrape_id, { timeout: 60 });
console.log(result.status);
```

## Core APIs

### Scrape

```typescript
const result = await client.scrape('https://example.com', {
  proxy: { location: 'US' },
  request: {
    device: 'desktop',
    only_main_content: true,
    block_ads: true,
  },
  output: {
    formats: ['html', 'markdown', 'links', 'screenshot'],
    screenshot: 'full_page'
  }
});
```

### Async Status Check

```typescript
const status = await client.getJobResult('scrape-id-123');
if (status.status === 'completed') {
  console.log(status.data.markdown);
} else if (status.status === 'failed') {
  console.error(status.message);
}
```

### Structured Extraction (`json` format)

`output.json.prompt` and `output.json.json_schema` are both optional.

```typescript
const result = await client.scrape('https://example.com', {
  output: {
    formats: ['json'],
    json: {
      prompt: 'Extract product name and price',
      json_schema: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          price: { type: 'number' }
        }
      }
    }
  }
});
```

### Search

```typescript
const result = await client.search({
  query: 'web scraping',
  location: 'New York, NY',
  language: 'en',
  limit: 10
});
console.log(result.data);
```

`result.data` is dynamic and may vary by backend response. Stable fields include `credits_used` and `credits_detail`.

### Balance

```typescript
const balance = await client.getBalance();
console.log(balance.credits);
console.log(balance.expire_at);
console.log(balance.expire_at_utc);
```

### Map

```typescript
const result = await client.map('https://example.com', {
  filter: '.*\\.html$',
  limit: 1000,
  include_subdomains: true,
  ignore_query_parameters: true
});
console.log(result.data.links);
```

### Crawl

```typescript
const job = await client.crawl('https://example.com', {
  crawler: {
    limit: 100,
    max_depth: 3,
    include: ['.*\\.html$'],
    exclude: ['.*\\/admin\\/.*']
  },
  output: { formats: ['markdown'] }
});

const crawlStatus = await client.getCrawlStatus(job.crawl_id);
console.log(crawlStatus.status);
```

### Webhook (Async)

```typescript
await client.scrape('https://example.com', {
  mode: 'async',
  webhook: {
    url: 'https://your-server.com/webhook',
    events: ['completed', 'failed']
  }
});
```

## Configuration

```typescript
const client = new XcrawlClient({
  apiKey: 'your-api-key',
  apiUrl: 'https://run.xcrawl.com',
  timeout: 60,
  maxRetries: 3,
  backoffFactor: 0.5,
});
```

Retry behavior:
- Retries: HTTP 5xx and network failures
- No retry: HTTP 4xx and validation errors

## Output Formats

Supported values in `output.formats`:
- `markdown`
- `html`
- `raw_html`
- `links`
- `summary`
- `screenshot`
- `json`

If `output.formats` is omitted or set to `[]`, the response returns `metadata` only.

## Error Handling

```typescript
import { XcrawlClient, XcrawlError, JobTimeoutError } from '@xcrawl/xcrawl';

const client = new XcrawlClient({ apiKey: 'your-api-key' });

try {
  const result = await client.scrape('https://example.com', {
    output: { formats: ['markdown'] }
  });
  console.log(result.data.markdown);
} catch (error) {
  if (error instanceof JobTimeoutError) {
    console.error(`Job ${error.jobId} timed out after ${error.timeoutSeconds}s`);
  } else if (error instanceof XcrawlError) {
    console.error(error.code, error.message, error.status, error.request_id);
  }
}
```

## TypeScript Support

The package ships with built-in TypeScript types.

```typescript
import type {
  ScrapeOptions,
  SearchOptions,
  MapOptions,
  CrawlOptions,
  XcrawlError,
  JobTimeoutError,
} from '@xcrawl/xcrawl';
```

## Requirements

- Node.js >= 14.0.0

## License

MIT
