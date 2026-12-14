/** Lowercases and strips accents so "energia" matches "Energía". */
export function normalize(text: string) {
    return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
}

export function matches(text: string, query: string) {
    return !query || normalize(text).includes(normalize(query))
}

export function plural(count: number, singular: string, pluralForm: string) {
    return `${count} ${count === 1 ? singular : pluralForm}`
}
