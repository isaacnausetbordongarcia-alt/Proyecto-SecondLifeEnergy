import { apiFetch } from '../../../services/api'
import type { KitComponent, KitComponentPayload } from '../types/kit-component'

const headers = { 'Content-Type': 'application/json' }

// Composite key: /kit-components/:kitId/:componentId
export const kitComponentService = {

    getAll: () => apiFetch<KitComponent[]>('/kit-components', { headers, method: 'GET' }),

    getByKit: (kitId: number) => apiFetch<KitComponent[]>(`/kit-components?kitId=${kitId}`, { headers, method: 'GET' }),

    create: (data: KitComponentPayload) => apiFetch<KitComponent>('/kit-components', {
        headers,
        method: 'POST',
        body: JSON.stringify(data),
    }),

    // Only the quantity can change; kit and component form the key.
    updateQuantity: (kitId: number, componentId: number, quantity: number) =>
        apiFetch<KitComponent>(`/kit-components/${kitId}/${componentId}`, {
            headers,
            method: 'PUT',
            body: JSON.stringify({ quantity }),
        }),

    remove: (kitId: number, componentId: number) =>
        apiFetch<void>(`/kit-components/${kitId}/${componentId}`, { headers, method: 'DELETE' }),
}
