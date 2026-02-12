import packageJson from '../../package.json'

let cachedVersion: string | null = null

export function getVersion(): string {
    if (!cachedVersion) {
        cachedVersion = packageJson?.version ?? '1.0.0'
    }
    return cachedVersion
}
