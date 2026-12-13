import { useEffect, useState } from 'react'
import { loadCatalog, type CatalogResult } from '../services/catalog-service'

type CatalogState = { status: 'loading' } | ({ status: 'ready' } & CatalogResult)

/** Carga los materiales una vez al montar la página. */
export function useCatalog(): CatalogState {
    const [state, setState] = useState<CatalogState>({ status: 'loading' })

    useEffect(() => {
        let active = true
        loadCatalog().then(result => {
            if (active) setState({ status: 'ready', ...result })
        })
        return () => {
            active = false
        }
    }, [])

    return state
}
