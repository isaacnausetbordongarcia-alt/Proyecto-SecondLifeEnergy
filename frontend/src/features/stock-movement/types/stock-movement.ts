export type StockMovementType = 'in' | 'out' | 'adjustment'

export interface StockMovement {
    id: number
    articleId: number
    userId: number
    type: StockMovementType
    /** Positive for in/out; may be negative for an adjustment. */
    quantity: number
    reason?: string | null
    createdAt?: string
    updatedAt?: string
}

export interface StockMovementPayload {
    articleId: number
    userId: number
    type: StockMovementType
    quantity: number
    reason?: string | null
}
