import packageJson from '../../package.json'

let cachedVersion: string | null = null

export function getVersion(): string {
    if (!cachedVersion) {
        cachedVersion = packageJson?.version ?? '1.1.1'
    }
    return cachedVersion
}
