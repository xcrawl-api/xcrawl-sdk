import axios, { type AxiosInstance, type AxiosRequestConfig, type AxiosResponse } from 'axios'
import { getVersion } from './getVersion'

export interface HttpClientOptions {
    apiKey: string
    apiUrl: string
    timeout?: number
    maxRetries?: number
    backoffFactor?: number
}

export class HttpClient {
    private instance: AxiosInstance
    private readonly apiKey: string
    private readonly apiUrl: string
    private readonly maxRetries: number
    private readonly backoffFactor: number

    constructor(options: HttpClientOptions) {
        this.apiKey = options.apiKey
        this.apiUrl = options.apiUrl.replace(/\/$/, '')
        this.maxRetries = options.maxRetries ?? 3
        this.backoffFactor = options.backoffFactor ?? 0.5

        this.instance = axios.create({
            baseURL: this.apiUrl,
            timeout: (options.timeout ?? 60) * 1000, // Convert seconds to milliseconds, default 60s
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.apiKey}`,
            },
            transitional: { clarifyTimeoutError: true },
        })
    }

    getApiUrl(): string {
        return this.apiUrl
    }

    getApiKey(): string {
        return this.apiKey
    }

    private async request<T = any>(config: AxiosRequestConfig): Promise<AxiosResponse<T>> {
        const version = getVersion()
        config.headers = {
            ...(config.headers || {}),
            'User-Agent': `xcrawl-sdk/${version}`,
        }

        let lastError: any
        for (let attempt = 0; attempt < this.maxRetries; attempt++) {
            try {
                const cfg: AxiosRequestConfig = { ...config }

                // If request body contains timeout, override request timeout
                if (cfg.method && ['post', 'put', 'patch'].includes(cfg.method.toLowerCase())) {
                    const data = (cfg.data ?? {}) as Record<string, unknown>
                    if (typeof data.timeout === 'number') {
                        cfg.timeout = (data.timeout + 5) * 1000 // timeout is in seconds, add 5s buffer, convert to ms
                    }
                }

                const res = await this.instance.request<T>(cfg)

                // If 502 error, retry
                if (res.status === 502 && attempt < this.maxRetries - 1) {
                    await this.sleep(this.backoffFactor * Math.pow(2, attempt))
                    continue
                }

                return res
            } catch (err: any) {
                lastError = err
                const status = err?.response?.status

                // Retry 5xx errors
                if (status && status >= 500 && attempt < this.maxRetries - 1) {
                    await this.sleep(this.backoffFactor * Math.pow(2, attempt))
                    continue
                }

                // Retry network errors
                if (err?.isAxiosError && !err.response && attempt < this.maxRetries - 1) {
                    await this.sleep(this.backoffFactor * Math.pow(2, attempt))
                    continue
                }

                throw err
            }
        }
        throw lastError ?? new Error('Unexpected HTTP client error')
    }

    private sleep(seconds: number): Promise<void> {
        return new Promise((r) => setTimeout(r, seconds * 1000))
    }

    post<T = any>(endpoint: string, body?: object, headers?: Record<string, string>) {
        return this.request<T>({ method: 'post', url: endpoint, data: body, headers })
    }

    get<T = any>(endpoint: string, headers?: Record<string, string>) {
        return this.request<T>({ method: 'get', url: endpoint, headers })
    }

    delete<T = any>(endpoint: string, headers?: Record<string, string>) {
        return this.request<T>({ method: 'delete', url: endpoint, headers })
    }

    prepareHeaders(idempotencyKey?: string): Record<string, string> {
        const headers: Record<string, string> = {}
        if (idempotencyKey) headers['x-idempotency-key'] = idempotencyKey
        return headers
    }
}
