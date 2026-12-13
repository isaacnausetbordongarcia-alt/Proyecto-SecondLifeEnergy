import { ButtonAnchor } from '../../../components/ui/Button'
import DetailSection from '../../../components/ui/DetailSection'
import Icon from '../../../components/ui/Icon'
import Modal from '../../../components/ui/Modal'
import SafetyNote from '../../../components/ui/SafetyNote'
import StatusPill from '../../../components/ui/StatusPill'
import StepList from '../../../components/ui/StepList'
import { ROUTES } from '../../../config/routes'
import { FORMAT_LABELS, type LibraryResource } from '../types/library'
import { externalHost } from '../../../utils/url'
import ContinueLearning from './ContinueLearning'
import FormatIcon from './FormatIcon'
import ResourcePreview from './ResourcePreview'

// Enlaces por defecto cuando el recurso no trae los suyos.
const DEFAULT_RELATED = [
    { label: 'Materiales relacionados', section: 'Catálogo', to: ROUTES.catalog },
    { label: 'Practicar el circuito', section: 'Simuladores', to: ROUTES.simulators },
    { label: 'Dudas sobre el recurso', section: 'Foro', to: ROUTES.forum },
]

interface ResourceDetailProps {
    resource: LibraryResource
    onClose: () => void
}

/**
 * "Recurso abierto" en una ventana emergente, organizado en bloques que se leen de un vistazo:
 * cabecera (formato + título) → objetivo → paso a paso → aviso de seguridad → continuar aprendiendo → acciones.
 */
export default function ResourceDetail({ resource, onClose }: ResourceDetailProps) {
    const format = FORMAT_LABELS[resource.format]
    const detail = resource.detail ?? {
        kicker: format.toUpperCase(),
        previewTitle: resource.title,
        steps: [],
        objective: resource.summary,
        body: '',
        related: DEFAULT_RELATED,
    }
    const isPdf = resource.url?.toLowerCase().endsWith('.pdf')
    const host = resource.url ? externalHost(resource.url) : null

    return (
        <Modal labelledBy="resource-detail-title" size="lg" onClose={onClose}>
            {/* Cabecera fija: qué es (formato) y cómo se llama */}
            <div className="sticky top-0 z-10 flex flex-col gap-3 border-b border-line bg-surface px-5 pt-3 pb-4 lg:px-7 lg:pt-6">
                <span className="mx-auto h-1 w-10 rounded-full bg-line lg:hidden" aria-hidden="true" />
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <FormatIcon format={resource.format} />
                        <div className="flex flex-col items-start gap-1">
                            <StatusPill tone="info">{format}</StatusPill>
                            <span className="text-xs text-ink-soft">{resource.meta}</span>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Cerrar recurso"
                        className="flex size-10 shrink-0 items-center justify-center rounded-lg text-ink-soft hover:bg-page hover:text-ink focus-visible:outline-2 focus-visible:outline-action"
                    >
                        <Icon name="close" size={20} />
                    </button>
                </div>
                <h2
                    id="resource-detail-title"
                    data-autofocus
                    tabIndex={-1}
                    className="font-display text-2xl leading-7 font-semibold text-ink outline-none lg:text-3xl lg:leading-9"
                >
                    {resource.title}
                </h2>
            </div>

            <div className="grid gap-6 px-5 py-5 lg:grid-cols-[1fr_300px] lg:gap-8 lg:px-7 lg:py-6">
                {/* Columna principal: qué vas a conseguir y cómo */}
                <div className="flex flex-col gap-6">
                    <DetailSection icon="target" title="Objetivo">
                        <p className="text-base leading-6 text-ink">{detail.objective}</p>
                    </DetailSection>

                    {detail.steps.length > 0 && (
                        <DetailSection icon="tick" title="Paso a paso">
                            <StepList steps={detail.steps} />
                        </DetailSection>
                    )}

                    {detail.body && (
                        <DetailSection icon="info" title="Sobre este recurso">
                            <p className="text-sm leading-6 text-ink-soft">{detail.body}</p>
                        </DetailSection>
                    )}

                    <SafetyNote>Prepare el material, revise las indicaciones de seguridad y trabaje con supervisión docente.</SafetyNote>
                </div>

                {/* Columna lateral: miniatura (solo escritorio) y adónde ir después */}
                <div className="flex flex-col gap-6">
                    <div className="hidden lg:block">
                        <ResourcePreview kicker={detail.kicker} title={detail.previewTitle} steps={[]} />
                    </div>
                    <ContinueLearning links={detail.related} />
                </div>
            </div>

            {/* Pie fijo con las acciones del recurso */}
            <div className="sticky bottom-0 flex flex-col gap-2 border-t border-line bg-surface px-5 py-4 lg:flex-row lg:items-center lg:gap-4 lg:px-7">
                {resource.url ? (
                    <>
                        <div className="flex flex-col gap-2 sm:flex-row sm:gap-3">
                            <ButtonAnchor href={resource.url} external className="w-full sm:w-auto">
                                <Icon name="external" size={16} /> Abrir {resource.format === 'guide' ? 'guía' : 'recurso'}
                            </ButtonAnchor>
                            {isPdf && (
                                <ButtonAnchor href={resource.url} download variant="secondary" className="w-full sm:w-auto">
                                    <Icon name="download" size={16} /> Descargar PDF
                                </ButtonAnchor>
                            )}
                        </div>
                        <div className="flex flex-col gap-0.5 text-xs leading-5 text-ink-soft">
                            {host && <p>Se abre en otra pestaña: {host}</p>}
                            {resource.isDemoFile && <p>PDF de demostración: el archivo es un ejemplo, no la guía definitiva.</p>}
                        </div>
                    </>
                ) : (
                    <p className="flex items-center gap-2 text-sm text-ink-soft">
                        <Icon name="info" size={18} className="text-action" /> Recurso en preparación: todavía no tiene un archivo publicado.
                    </p>
                )}
            </div>
        </Modal>
    )
}
