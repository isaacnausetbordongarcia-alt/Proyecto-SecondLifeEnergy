export interface AuthCredentials {
    username: string
    password: string
}

export interface AuthResponse {
    token: string
    expiresIn: number
}

/** Current user with roles and permissions (GET /auth/me). */
export interface CurrentUser {
    id: number
    name: string
    email: string
    roles: string[]
    /** "resource:action" codes, e.g. "role:read". */
    permissions: string[]
}
