import type { RelatedLink } from '../../../types/links'

/** Kits and components have different request limits (HU-04). */
export type MaterialKind = 'kit' | 'component'

export type Availability = 'available' | 'low' | 'out'

export interface CatalogItem {
    id: number
    code: string        // "SLE-01"
    family: string      // "SOLAR"
    kind: MaterialKind
    kindLabel: string
    name: string
    description: string
    meta: string
    availability: Availability
    detail?: {
        summary: string
        contents: string[]
        safety: string
        related: RelatedLink[]
    }
}

export interface RequestLine {
    itemId: number
    name: string
    kind: MaterialKind
    quantity: number
}

/** Max units per line: 1 per kit, 10 per component. */
export const MAX_QUANTITY: Record<MaterialKind, number> = {
    kit: 1,
    component: 10,
}
