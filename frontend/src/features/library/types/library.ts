import type { RelatedLink } from '../../../types/links'

export type { RelatedLink }

export type ResourceFormat = 'guide' | 'pdf' | 'video' | 'exercise' | 'quiz' | 'link'

export const FORMAT_LABELS: Record<ResourceFormat, string> = {
    guide: 'Guía',
    pdf: 'PDF',
    video: 'Vídeo',
    exercise: 'Ejercicio',
    quiz: 'Cuestionario',
    link: 'Enlace externo',
}


export interface LibraryResource {
    id: number
    format: ResourceFormat
    title: string
    summary: string
    meta: string
    relatedMaterial?: string
    url?: string
    isDemoFile?: boolean // Demo PDF: the user is warned (HU-07)
    detail?: {
        kicker: string
        previewTitle: string
        steps: string[]
        objective: string
        body: string
        related: RelatedLink[]
    }
}
