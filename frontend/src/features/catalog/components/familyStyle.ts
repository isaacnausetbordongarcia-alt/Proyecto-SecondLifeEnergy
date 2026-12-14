import type { IconName } from '../../../components/ui/Icon'

interface FamilyStyle {
    icon: IconName
    background: string
    color: string
}

const STYLES: Record<string, FamilyStyle> = {
    SOLAR: { icon: 'sun', background: 'bg-success-soft', color: 'text-brand-green-strong' },
    MEDICIÓN: { icon: 'gauge', background: 'bg-info-soft', color: 'text-action' },
    BATERÍA: { icon: 'battery', background: 'bg-sle-warning-bg', color: 'text-sle-navy' },
    CONVERSIÓN: { icon: 'circuit', background: 'bg-info-soft', color: 'text-action' },
    CONTROL: { icon: 'cpu', background: 'bg-info-soft', color: 'text-action' },
    CONEXIÓN: { icon: 'plug', background: 'bg-page', color: 'text-action' },
    MONTAJE: { icon: 'wrench', background: 'bg-sle-warning-bg', color: 'text-sle-navy' },
}

const DEFAULT_STYLE: FamilyStyle = { icon: 'box', background: 'bg-page', color: 'text-action' }

export function familyStyle(family: string): FamilyStyle {
    return STYLES[family] ?? DEFAULT_STYLE
}
