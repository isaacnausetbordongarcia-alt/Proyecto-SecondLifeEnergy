/** The API stores the image URL, not the file. */
export interface ArticleImage {
    id: number
    articleId: number
    url: string
    altText?: string | null
    sortOrder: number
    createdAt?: string
    updatedAt?: string
}

export interface ArticleImagePayload {
    articleId: number
    url: string
    altText?: string | null
    sortOrder?: number
}
