// API links: only https:// or same-site paths are allowed (HU-07), so http:, javascript: or //other-site never render as links.

export function safeResourceUrl(url: string | null | undefined): string | undefined {
    if (!url) return undefined
    const value = url.trim()
    if (value.startsWith('/') && !value.startsWith('//')) return value
    try {
        return new URL(value).protocol === 'https:' ? value : undefined
    } catch {
        return undefined
    }
}

/** Domain of an external link, or null for a same-site path. */
export function externalHost(url: string): string | null {
    return url.startsWith('https://') ? new URL(url).host : null
}
