import { apiFetch } from '../../../services/api'
import type { ResourceTag, ResourceTagPayload } from '../types/resource-tag'

export const resourceTagService = {

    getAll: () => apiFetch<ResourceTag[]>('/resource-tags', {
        headers: { 'Content-Type': 'application/json' },
        method: 'GET'
    }),

    getByResource: (resourceId: number) => apiFetch<ResourceTag[]>(`/resource-tags?resourceId=${resourceId}`, {
        headers: { 'Content-Type': 'application/json' },
        method: 'GET'
    }),

    create: (data: ResourceTagPayload) => apiFetch<ResourceTag>('/resource-tags', {
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
        body: JSON.stringify(data)
    }),

    // Composite key (resourceId + tagId): no update, only assign or remove
    remove: (resourceId: number, tagId: number) => apiFetch<void>(`/resource-tags/${resourceId}/${tagId}`, {
        headers: { 'Content-Type': 'application/json' },
        method: 'DELETE'
    }),
}