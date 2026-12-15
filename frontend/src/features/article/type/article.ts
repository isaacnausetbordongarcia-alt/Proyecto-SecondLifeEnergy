export interface Article {
    id: number
    categoryId: number
    createdById: number
    name: string
    description?: string | null
    type: string
    specifications?: string | null
    stock: number
    status: string
    createdAt?: string
    updatedAt?: string
}

// createdById is set by the backend from the token
export interface ArticlePayload {
    categoryId: number
    name: string
    description?: string | null
    type: string
    specifications?: string | null
    stock: number
    status: string
}