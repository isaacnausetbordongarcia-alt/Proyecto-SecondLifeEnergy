import { MAX_QUANTITY, type CatalogItem } from '../types/catalog'

// Reglas de la solicitud (HU-04) en un solo sitio: las usan la tarjeta y la ficha del material.

/** true si se puede añadir una unidad más de este material. */
export function canAdd(item: CatalogItem, quantityInRequest: number) {
    return item.availability !== 'out' && quantityInRequest < MAX_QUANTITY[item.kind]
}

/** Motivo por el que no se puede añadir, o null si sí se puede. */
export function blockedReason(item: CatalogItem, quantityInRequest: number) {
    if (item.availability === 'out') return 'No disponible'
    if (quantityInRequest >= MAX_QUANTITY[item.kind]) return 'Máximo en la solicitud'
    return null
}
