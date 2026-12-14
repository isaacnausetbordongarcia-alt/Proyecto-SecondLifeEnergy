export interface RequestItem {
    id: number
    requestId: number
    articleId: number
    quantity: number            // max 1 per kit, 10 per component
}

export interface RequestItemPayload {
    requestId: number
    articleId: number
    quantity: number
}