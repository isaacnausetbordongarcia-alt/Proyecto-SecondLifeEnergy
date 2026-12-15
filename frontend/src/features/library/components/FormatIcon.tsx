import Icon from '../../../components/ui/Icon'
import type { ResourceFormat } from '../types/library'
import { FORMAT_STYLES } from './formatStyle'

export default function FormatIcon({ format }: { format: ResourceFormat }) {
    return (
        <span className={`flex size-12 shrink-0 items-center justify-center rounded-lg ${FORMAT_STYLES[format].tint}`}>
            <Icon name={FORMAT_STYLES[format].icon} strokeWidth={1.5} />
        </span>
    )
}
