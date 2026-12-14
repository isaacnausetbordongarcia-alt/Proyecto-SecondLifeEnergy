import { useEffect, useState } from 'react'

/**
 * Loads a lookup list once (roles, users, articles…) to fill selects and show names instead of ids. Returns
 * [] on failure. `loader` must be stable.
 */
export function useLookup<T>(loader: () => Promise<T[]>) {
    const [items, setItems] = useState<T[]>([])
    const [failed, setFailed] = useState(false)

    useEffect(() => {
        let active = true
        loader()
            .then(result => {
                if (active) setItems(result)
            })
            .catch(() => {
                if (active) setFailed(true)
            })
        return () => {
            active = false
        }
    }, [loader])

    return { items, failed }
}
