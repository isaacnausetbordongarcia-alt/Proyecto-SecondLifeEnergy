import type { FormValues } from './types'

// Form values are always strings; these helpers convert them to what the API expects.

export const text = (values: FormValues, name: string) => String(values[name] ?? '').trim()

/** Empty becomes `null` so the value is cleared in the database. */
export const optionalText = (values: FormValues, name: string) => text(values, name) || null

export const integer = (values: FormValues, name: string) => Number.parseInt(text(values, name), 10)

export const checked = (values: FormValues, name: string) => values[name] === true

/** "Panel solar 100 W" → "panel-solar-100-w" */
export function slugify(value: string) {
    return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()
        .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}
