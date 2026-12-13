import type { IconName } from '../../../components/ui/Icon'

export interface FlowStep {
    label: string
    icon: IconName
    tone: 'green' | 'blue'
}

export interface Simulator {
    id: string
    name: string
    /** Texto pequeño sobre el diagrama, p. ej. "Generación / Circuito / Medida" */
    flowCaption: string
    steps: FlowStep[]
    description: string
    host: string
    url: string
    cta: string
    practice: {
        title: string
        link: string
        /** Destino interno al que lleva el enlace */
        target: string
    }
}
