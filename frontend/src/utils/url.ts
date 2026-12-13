// Enlaces que vienen de la API: solo se aceptan https:// o rutas de este mismo sitio (HU-07).
// Así un recurso mal dado de alta (http://, javascript:, //otro-sitio…) no llega a pintarse como enlace.

/** Devuelve la URL si es segura para enlazarla, o undefined. */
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

/** Dominio de un enlace externo (para mostrar el destino), o null si es una ruta del propio sitio. */
export function externalHost(url: string): string | null {
    return url.startsWith('https://') ? new URL(url).host : null
}
