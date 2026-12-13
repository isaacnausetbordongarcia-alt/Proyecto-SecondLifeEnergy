import Button, { ButtonAnchor } from '../../../components/ui/Button'
import StatusPill from '../../../components/ui/StatusPill'
import { FORMAT_LABELS, type LibraryResource } from '../types/library'
import { externalHost } from '../../../utils/url'
import FormatIcon from './FormatIcon'

interface ResourceCardProps {
    resource: LibraryResource
    isOpen: boolean
    onOpen: (id: number) => void
}

/** Tarjeta de un recurso. Los enlaces externos se abren fuera; el resto se abre en una ventana emergente. */
export default function ResourceCard({ resource, isOpen, onOpen }: ResourceCardProps) {
    const host = resource.url ? externalHost(resource.url) : null
    const isExternal = resource.format === 'link' && host !== null

    return (
        <article
            className={`relative flex h-full flex-col gap-4 overflow-hidden rounded-lg border bg-surface p-6 transition duration-200 hover:shadow-lg hover:shadow-ink/5 motion-safe:hover:-translate-y-0.5 ${isOpen ? 'border-action' : 'border-line hover:border-action/50'}`}
        >
            <div className="flex items-center justify-between">
                <FormatIcon format={resource.format} />
                <StatusPill tone="info">{FORMAT_LABELS[resource.format]}</StatusPill>
            </div>
            <h3 className="font-display text-xl leading-6 font-semibold text-ink">{resource.title}</h3>
            <p className="flex-1 text-sm leading-5 text-ink-soft">{resource.summary}</p>
            <p className="text-xs leading-4 text-ink-soft">{resource.meta}</p>

            {isExternal ? (
                <ButtonAnchor href={resource.url!} external variant="secondary" className="w-full lg:font-semibold">
                    Abrir enlace externo <span aria-hidden="true">↗</span>
                    <span className="sr-only">(se abre en otra pestaña: {host})</span>
                </ButtonAnchor>
            ) : (
                <Button
                    variant="secondary"
                    className="w-full lg:font-semibold"
                    aria-haspopup="dialog"
                    onClick={() => onOpen(resource.id)}
                >
                    Ver recurso
                </Button>
            )}
        </article>
    )
}
