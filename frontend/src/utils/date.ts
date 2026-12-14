/** "2026-12-14T10:00:00Z" → "14 dic 2026"; "—" if missing or invalid. */
export function formatDate(value?: string | null) {
    if (!value) return '—'
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium' }).format(date)
}
