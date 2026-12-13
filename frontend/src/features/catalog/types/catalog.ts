import type { RelatedLink } from '../../../types/links'

/** Tipo de material: los kits y los componentes tienen límites de solicitud distintos (HU-04). */
export type MaterialKind = 'kit' | 'component'

export type Availability = 'available' | 'low' | 'out'

/** Material tal como lo muestra el catálogo (independiente de cómo venga de la API). */
export interface CatalogItem {
    id: number
    code: string        // "SLE-01"
    family: string      // "SOLAR"
    kind: MaterialKind
    kindLabel: string   // "Kit educativo", "Componente", "Accesorios"…
    name: string
    description: string
    meta: string        // "Incluye guía · Montaje con supervisión"
    availability: Availability
    /** Datos de la ficha del material (HU-03). Si faltan, la ficha usa la descripción. */
    detail?: {
        summary: string
        contents: string[] // "Contenido del kit"
        safety: string // "Antes de empezar"
        related: RelatedLink[]
    }
}

export interface RequestLine {
    itemId: number
    name: string
    kind: MaterialKind
    quantity: number
}

/** Máximo de unidades por línea: 1 por kit y 10 por componente. */
export const MAX_QUANTITY: Record<MaterialKind, number> = {
    kit: 1,
    component: 10,
}
