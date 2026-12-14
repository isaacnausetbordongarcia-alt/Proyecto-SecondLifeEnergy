import { articleService } from '../../article/service/article-service'
import type { Article } from '../../article/type/article'
import { DEMO_CATALOG } from '../data/demo-catalog'
import type { Availability, CatalogItem } from '../types/catalog'

const FAMILY: Record<string, string> = {
    kit: 'KIT',
    panel: 'SOLAR',
    battery: 'BATERÍA',
    cell: 'BATERÍA',
    bms: 'BATERÍA',
    inverter: 'CONVERSIÓN',
    controller: 'CONTROL',
    sensor: 'MEDICIÓN',
    cable: 'CONEXIÓN',
    mounting: 'MONTAJE',
}

function availabilityOf(article: Article): Availability {
    if (article.stock <= 0 || article.status === 'out_of_stock') return 'out'
    if (article.status === 'low_stock') return 'low'
    return 'available'
}

export function toCatalogItem(article: Article): CatalogItem {
    const isKit = article.type === 'kit'
    return {
        id: article.id,
        code: `SLE-${String(article.id).padStart(2, '0')}`,
        family: FAMILY[article.type] ?? article.type.toUpperCase(),
        kind: isKit ? 'kit' : 'component',
        kindLabel: isKit ? 'Kit educativo' : 'Componente',
        name: article.name,
        description: article.description ?? '',
        meta: `${article.stock} unidades en stock`,
        availability: availabilityOf(article),
    }
}

export interface CatalogResult {
    items: CatalogItem[]
    /** True when demo data is shown because the API did not respond. */
    isDemo: boolean
}

export async function loadCatalog(): Promise<CatalogResult> {
    try {
        const articles = await articleService.getAll()
        // Drafts are not shown in the catalog.
        const items = articles.filter(article => article.status !== 'draft').map(toCatalogItem)
        return { items, isDemo: false }
    } catch {
        return { items: DEMO_CATALOG, isDemo: true }
    }
}
