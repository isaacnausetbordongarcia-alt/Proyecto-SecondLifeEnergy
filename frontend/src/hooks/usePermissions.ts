import { createContext, useContext, useEffect, useState } from 'react'
import { authService } from '../features/auth/services/authService'
import type { CurrentUser } from '../features/auth/types/auth'

export interface PermissionsValue {
    /**
     * loading: fetching. ready: permissions known. unknown: not returned, so everything is shown and the API
     * still blocks what is not allowed.
     */
    status: 'loading' | 'ready' | 'unknown'
    user: CurrentUser | null
    can: (permission: string) => boolean
}

const ALLOW_ALL: PermissionsValue = { status: 'unknown', user: null, can: () => true }

export const PermissionsContext = createContext<PermissionsValue>(ALLOW_ALL)

export function usePermissions() {
    return useContext(PermissionsContext)
}

type LoadState = { token: string; user: CurrentUser | null }

/**
 * Fetches the user's roles and permissions; refetches when the token changes. Hiding a button is not
 * security: it only avoids offering actions the API would reject.
 */
export function useLoadPermissions(token: string | undefined): PermissionsValue {
    // Store which token the response belongs to, so a token change invalidates it automatically.
    const [loaded, setLoaded] = useState<LoadState | null>(null)

    useEffect(() => {
        if (!token) return
        let active = true
        authService.me()
            .then(user => {
                if (active) setLoaded({ token, user })
            })
            .catch(() => {
                if (active) setLoaded({ token, user: null })
            })
        return () => {
            active = false
        }
    }, [token])

    if (!token || loaded?.token !== token) return { status: 'loading', user: null, can: () => false }
    if (!loaded.user) return ALLOW_ALL
    const permissions = new Set(loaded.user.permissions)
    return { status: 'ready', user: loaded.user, can: permission => permissions.has(permission) }
}
