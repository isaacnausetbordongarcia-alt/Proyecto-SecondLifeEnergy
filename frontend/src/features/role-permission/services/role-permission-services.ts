import { apiFetch } from '../../../services/api'
import type { RolePermission } from '../types/role-permission'

const headers = { 'Content-Type': 'application/json' }

// The API cannot update an assignment: delete it and create a new one.
export const rolePermissionService = {

    getAll: () => apiFetch<RolePermission[]>('/role-permissions', { headers, method: 'GET' }),

    create: (data: RolePermission) => apiFetch<RolePermission>('/role-permissions', {
        headers,
        method: 'POST',
        body: JSON.stringify(data),
    }),

    remove: (roleId: number, permissionId: number) =>
        apiFetch<void>(`/role-permissions/${roleId}/${permissionId}`, { headers, method: 'DELETE' }),
}
