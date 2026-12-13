import type { IconName } from '../../../components/ui/Icon'
import type { ResourceFormat } from '../types/library'

interface FormatStyle {
    icon: IconName
    /** Fondo y color del recuadro del icono. */
    tint: string
}

// Cada formato tiene su icono y su color, para distinguir los recursos de un vistazo.
export const FORMAT_STYLES: Record<ResourceFormat, FormatStyle> = {
    guide: { icon: 'book', tint: 'bg-success-soft text-brand-green-strong' },
    pdf: { icon: 'file', tint: 'bg-info-soft text-action' },
    video: { icon: 'play', tint: 'bg-sle-warning-bg text-[#8a5a00]' },
    exercise: { icon: 'cpu', tint: 'bg-info-soft text-action' },
    quiz: { icon: 'check', tint: 'bg-success-soft text-brand-green-strong' },
    link: { icon: 'external', tint: 'bg-page text-ink' },
}
