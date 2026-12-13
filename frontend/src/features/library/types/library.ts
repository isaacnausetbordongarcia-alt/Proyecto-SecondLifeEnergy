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


/** Recurso tal como lo muestra la biblioteca (independiente de la API). */
export interface LibraryResource {
    id: number
    format: ResourceFormat
    title: string
    summary: string
    meta: string // línea pequeña: "Relacionado: Kit de energía solar"
    relatedMaterial?: string // para el filtro "Material relacionado"
    url?: string // https:// del recurso
    isDemoFile?: boolean // PDF de demostración: se avisa al usuario (HU-07)
    detail?: {
        kicker: string // "GUÍA DE MONTAJE"
        previewTitle: string
        steps: string[]
        objective: string
        body: string
        related: RelatedLink[]
    }
}
