import { apiFetch } from '../../../services/api'
import type { UserRole, UserRolePayload } from '../types/user-role'

const headers = { 'Content-Type': 'application/json' }

export const userRoleService = {

    getAll: () => apiFetch<UserRole[]>('/user-roles', { headers, method: 'GET' }),

    create: (data: UserRolePayload) => apiFetch<UserRole>('/user-roles', {
        headers,
        method: 'POST',
        body: JSON.stringify(data),
    }),

    // Composite key: /user-roles/:userId/:roleId
    remove: (userId: number, roleId: number) => apiFetch<void>(`/user-roles/${userId}/${roleId}`, {
        headers,
        method: 'DELETE',
    }),
}
