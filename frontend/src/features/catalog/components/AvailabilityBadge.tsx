import StatusPill, { type PillTone } from '../../../components/ui/StatusPill'
import type { Availability } from '../types/catalog'

const STYLES: Record<Availability, { label: string; tone: PillTone }> = {
    available: { label: 'Disponible', tone: 'success' },
    low: { label: 'Pocas unidades', tone: 'warning' },
    out: { label: 'Agotado', tone: 'error' },
}

/** Disponibilidad del material ("Disponible", "Pocas unidades", "Agotado"). */
export default function AvailabilityBadge({ availability }: { availability: Availability }) {
    const { label, tone } = STYLES[availability]
    return <StatusPill tone={tone}>{label}</StatusPill>
}
