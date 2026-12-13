import { resourceService } from '../../resource/service/resource-service'
import type { Resource } from '../../resource/types/resource'
import { DEMO_LIBRARY } from '../data/demo-library'
import { safeResourceUrl } from '../../../utils/url'
import type { LibraryResource, ResourceFormat } from '../types/library'

// Correspondencia entre el campo `type` de la API y los formatos de la biblioteca.
const FORMAT_BY_TYPE: Record<string, ResourceFormat> = {
    guide: 'guide',
    tutorial: 'guide',
    article: 'guide',
    document: 'pdf',
    pdf: 'pdf',
    video: 'video',
    exercise: 'exercise',
    quiz: 'quiz',
    link: 'link',
}

const DIFFICULTY: Record<string, string> = {
    beginner: 'Nivel inicial',
    intermediate: 'Nivel intermedio',
    advanced: 'Nivel avanzado',
}

/** Convierte un recurso de la API al formato que pinta la biblioteca. */
export function toLibraryResource(resource: Resource): LibraryResource {
    const topic = resource.topic.charAt(0).toUpperCase() + resource.topic.slice(1)
    return {
        id: resource.id,
        format: FORMAT_BY_TYPE[resource.type] ?? 'link',
        title: resource.title,
        summary: resource.description ?? '',
        meta: `${topic} · ${DIFFICULTY[resource.difficulty] ?? resource.difficulty}`,
        url: safeResourceUrl(resource.url),
    }
}

export interface LibraryResult {
    items: LibraryResource[]
    isDemo: boolean
}

export async function loadLibrary(): Promise<LibraryResult> {
    try {
        const resources = await resourceService.getAll({ status: 'published' })
        return { items: resources.map(toLibraryResource), isDemo: false }
    } catch {
        return { items: DEMO_LIBRARY, isDemo: true }
    }
}
