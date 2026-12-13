import type { IconName } from '../../../components/ui/Icon'

/** Una caja del esquema de ejemplo ("Generación → Circuito → Medida"). */
export interface FlowStep {
    label: string
    icon: IconName
    tone: 'green' | 'blue'
}

/** Herramienta de simulación externa. */
export interface Simulator {
    id: string
    name: string
    /** Texto pequeño sobre el esquema, p. ej. "Generación / Circuito / Medida". */
    flowCaption: string
    steps: FlowStep[]
    description: string
    /** Dirección que se muestra al usuario, sin "https://". */
    host: string
    url: string
    cta: string
    /** Práctica de la biblioteca para acompañar la simulación. */
    practice: {
        title: string
        label: string
        to: string
    }
}

/** Paso de "Antes, durante y después de simular". */
export interface ProcessStep {
    title: string
    text: string
    tone: 'green' | 'blue' | 'navy'
}
