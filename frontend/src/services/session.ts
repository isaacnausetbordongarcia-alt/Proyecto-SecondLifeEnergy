const KEY = 'second-life-energy-session'
export const SESSION_EVENT = 'second-life-energy-session-change'

export interface Session {
    token: string
    username: string
    expiresAt: number
}

export function getSession(): Session | null {
    try {
        const session = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Session | null
        if (session && session.expiresAt > Date.now())
            return session
    } catch { /* Ignore invalid or unavailable browser storage. */ }
    return null
}

export function saveSession(session: Session) {
    sessionStorage.setItem(KEY, JSON.stringify(session))
    window.dispatchEvent(new Event(SESSION_EVENT))
}

export function clearSession() {
    sessionStorage.removeItem(KEY)
    window.dispatchEvent(new Event(SESSION_EVENT))
}

/** Session user id from the token (`sub`). Only used to fill forms: the server always decides permissions. */
export function getSessionUserId(): number | null {
    const token = getSession()?.token
    if (!token) return null
    try {
        const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
        const id = Number(JSON.parse(atob(payload)).sub)
        return Number.isInteger(id) && id > 0 ? id : null
    } catch {
        return null
    }
}
