import Button from '../../../components/ui/Button'
import Icon from '../../../components/ui/Icon'

interface CreatedTokenNoticeProps {
    message: string
    copied: boolean
    onCopy: () => void
}

/** Aviso tras crear una invitación: permite copiar el código sin mostrarlo en pantalla. */
export default function CreatedTokenNotice({ message, copied, onCopy }: CreatedTokenNoticeProps) {
    return (
        <div role="status" className="flex flex-col gap-3 rounded-md border border-line border-l-4 border-l-brand-green-strong bg-surface px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
                <p className="text-sm font-semibold text-ink">{message}</p>
                <p className="text-xs leading-5 text-ink-soft">
                    Copie el código y entréguelo por un canal seguro. No volverá a estar disponible.
                </p>
            </div>
            <Button variant="secondary" onClick={onCopy} className="h-9 shrink-0 rounded-md px-4">
                <Icon name={copied ? 'check' : 'copy'} size={16} />
                {copied ? 'Copiado' : 'Copiar código'}
            </Button>
        </div>
    )
}
