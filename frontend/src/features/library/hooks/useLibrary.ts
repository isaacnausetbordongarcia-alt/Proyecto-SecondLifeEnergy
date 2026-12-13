import { useEffect, useState } from 'react'
import { loadLibrary, type LibraryResult } from '../services/library-service'

type LibraryState = { status: 'loading' } | ({ status: 'ready' } & LibraryResult)

/** Carga los recursos una vez al montar la página. */
export function useLibrary(): LibraryState {
    const [state, setState] = useState<LibraryState>({ status: 'loading' })

    useEffect(() => {
        let active = true
        loadLibrary().then(result => {
            if (active) setState({ status: 'ready', ...result })
        })
        return () => {
            active = false
        }
    }, [])

    return state
}
