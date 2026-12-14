import type { IconName } from '../../../components/ui/Icon'

export interface FlowStep {
    label: string
    icon: IconName
    tone: 'green' | 'blue'
}

export interface Simulator {
    id: string
    name: string
    flowCaption: string
    steps: FlowStep[]
    description: string
    host: string
    url: string
    cta: string
    practice: {
        title: string
        label: string
        to: string
    }
}

export interface ProcessStep {
    title: string
    text: string
    tone: 'green' | 'blue' | 'navy'
}
