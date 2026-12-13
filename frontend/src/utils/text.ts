/** Pasa a minúsculas y quita tildes, para buscar sin distinguir "energia" de "Energía". */
export function normalize(text: string) {
    return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
}

/** true si `text` contiene `query` (ignorando mayúsculas y tildes). Una búsqueda vacía coincide siempre. */
export function matches(text: string, query: string) {
    return !query || normalize(text).includes(normalize(query))
}

/** "1 material", "3 materiales". */
export function plural(count: number, singular: string, pluralForm: string) {
    return `${count} ${count === 1 ? singular : pluralForm}`
}
