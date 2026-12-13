import { useEffect, useState } from 'react'
import { clearSession, getSession, SESSION_EVENT } from '../services/session'

/** Devuelve la sesión actual, se actualiza al iniciar/cerrar sesión y la cierra al caducar. */
export function useSession() {
    const [session, setSession] = useState(getSession)

    useEffect(() => {
        const sync = () => setSession(getSession())
        window.addEventListener(SESSION_EVENT, sync)
        return () => window.removeEventListener(SESSION_EVENT, sync)
    }, [])

    useEffect(() => {
        if (!session) return
        const timeout = window.setTimeout(clearSession, Math.max(0, session.expiresAt - Date.now()))
        return () => window.clearTimeout(timeout)
    }, [session])

    return session
}
