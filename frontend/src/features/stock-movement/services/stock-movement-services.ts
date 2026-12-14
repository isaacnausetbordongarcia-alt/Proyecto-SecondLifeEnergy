import { apiFetch } from '../../../services/api'
import type { StockMovement, StockMovementPayload } from '../types/stock-movement'

const headers = { 'Content-Type': 'application/json' }

// Stock movements are a history log: the API only allows listing and creating them.
export const stockMovementService = {

    getAll: () => apiFetch<StockMovement[]>('/stock-movements', { headers, method: 'GET' }),

    getByArticle: (articleId: number) => apiFetch<StockMovement[]>(`/stock-movements?articleId=${articleId}`, { headers, method: 'GET' }),

    create: (data: StockMovementPayload) => apiFetch<StockMovement>('/stock-movements', {
        headers,
        method: 'POST',
        body: JSON.stringify(data),
    }),
}
