import type { ProxyConfig } from '../types'

const DEFAULT_PROXY_LOCATION = 'US'

export function withDefaultProxyLocation<T extends { proxy?: ProxyConfig }>(options?: T): T | { proxy: ProxyConfig } {
    const proxy: ProxyConfig = {
        location: DEFAULT_PROXY_LOCATION,
        ...(options?.proxy ?? {})
    }

    if (!options) {
        return { proxy }
    }

    return {
        ...options,
        proxy
    }
}
