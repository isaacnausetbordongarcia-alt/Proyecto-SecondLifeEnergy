import { apiFetch } from '../../../services/api'
import type { ArticleImage, ArticleImagePayload } from '../types/article-image'

const headers = { 'Content-Type': 'application/json' }

export const articleImageService = {

    getAll: () => apiFetch<ArticleImage[]>('/article-images', { headers, method: 'GET' }),

    getByArticle: (articleId: number) => apiFetch<ArticleImage[]>(`/article-images?articleId=${articleId}`, { headers, method: 'GET' }),

    create: (data: ArticleImagePayload) => apiFetch<ArticleImage>('/article-images', {
        headers,
        method: 'POST',
        body: JSON.stringify(data),
    }),

    update: (id: number, data: Partial<ArticleImagePayload>) => apiFetch<ArticleImage>(`/article-images/${id}`, {
        headers,
        method: 'PUT',
        body: JSON.stringify(data),
    }),

    remove: (id: number) => apiFetch<void>(`/article-images/${id}`, { headers, method: 'DELETE' }),
}
