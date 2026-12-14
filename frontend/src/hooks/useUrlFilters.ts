import { useSearchParams } from 'react-router-dom'

/** Filters stored in the URL (?q=…&tipo=…) so they can be shared, reloaded and used with Back. */
export function useUrlFilters<K extends string>(keys: readonly K[]) {
    const [searchParams, setSearchParams] = useSearchParams()

    const values = Object.fromEntries(keys.map(key => [key, searchParams.get(key) ?? ''])) as Record<K, string>
    const isFiltered = keys.some(key => values[key] !== '')

    /** Empty values are not written to the URL. */
    function setFilters(next: Partial<Record<K, string>>) {
        const params = new URLSearchParams()
        for (const key of keys) {
            const value = next[key]?.trim()
            if (value) params.set(key, value)
        }
        setSearchParams(params)
    }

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
        /** Use as the form `key` to reset it when the filters change. */
        formKey: keys.map(key => values[key]).join('|'),
    }
}
