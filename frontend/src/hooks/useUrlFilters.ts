import { useSearchParams } from 'react-router-dom'

/**
 * Filtros guardados en la URL (?q=…&tipo=…): se pueden compartir, recargar y usar con "Atrás".
 * `keys` son los nombres de los parámetros que maneja la página.
 */
export function useUrlFilters<K extends string>(keys: readonly K[]) {
    const [searchParams, setSearchParams] = useSearchParams()

    const values = Object.fromEntries(keys.map(key => [key, searchParams.get(key) ?? ''])) as Record<K, string>
    const isFiltered = keys.some(key => values[key] !== '')

    /** Sustituye todos los filtros (los vacíos no se escriben en la URL). */
    function setFilters(next: Partial<Record<K, string>>) {
        const params = new URLSearchParams()
        for (const key of keys) {
            const value = next[key]?.trim()
            if (value) params.set(key, value)
        }
        setSearchParams(params)
    }

    /** Cambia un único parámetro conservando el resto. */
    function setParam(key: string, value: string | null) {
        const params = new URLSearchParams(searchParams)
        if (value) params.set(key, value)
        else params.delete(key)
        setSearchParams(params, { preventScrollReset: true })
    }

    return {
        values,
        isFiltered,
        setFilters,
        setParam,
        getParam: (key: string) => searchParams.get(key),
        clear: () => setSearchParams({}),
        /** Úsalo como `key` del formulario para reiniciarlo cuando cambian los filtros. */
        formKey: keys.map(key => values[key]).join('|'),
    }
}
