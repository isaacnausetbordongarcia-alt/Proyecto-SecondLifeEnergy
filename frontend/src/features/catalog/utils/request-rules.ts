import { MAX_QUANTITY, type CatalogItem } from '../types/catalog'

// Request rules (HU-04), shared by the material card and detail view.

export function canAdd(item: CatalogItem, quantityInRequest: number) {
    return item.availability !== 'out' && quantityInRequest < MAX_QUANTITY[item.kind]
}

export function blockedReason(item: CatalogItem, quantityInRequest: number) {
    if (item.availability === 'out') return 'No disponible'
    if (quantityInRequest >= MAX_QUANTITY[item.kind]) return 'Máximo en la solicitud'
    return null
}
