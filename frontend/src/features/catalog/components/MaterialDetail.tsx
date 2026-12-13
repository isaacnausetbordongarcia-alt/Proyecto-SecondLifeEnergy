import Button from '../../../components/ui/Button'
import DetailSection from '../../../components/ui/DetailSection'
import Icon from '../../../components/ui/Icon'
import Modal from '../../../components/ui/Modal'
import RelatedLinks from '../../../components/ui/RelatedLinks'
import SafetyNote from '../../../components/ui/SafetyNote'
import { ROUTES } from '../../../config/routes'
import { MAX_QUANTITY, type CatalogItem } from '../types/catalog'
import { blockedReason } from '../utils/request-rules'
import { plural } from '../../../utils/text'
import AvailabilityBadge from './AvailabilityBadge'
import { familyStyle } from './familyStyle'

interface MaterialDetailProps {
    item: CatalogItem
    quantityInRequest: number
    onAdd: (item: CatalogItem) => void
    onClose: () => void
}

/**
 * Ficha del material (HU-03) en una ventana emergente, organizada en bloques:
 * cabecera (familia, tipo, disponibilidad) → para qué sirve → contenido → seguridad → recursos → solicitar.
 */
export default function MaterialDetail({ item, quantityInRequest, onAdd, onClose }: MaterialDetailProps) {
    const blocked = blockedReason(item, quantityInRequest)
    const style = familyStyle(item.family)
    const max = MAX_QUANTITY[item.kind]
    const detail = item.detail ?? {
        summary: item.description,
        contents: [],
        safety: 'Consulte la guía de seguridad y trabaje con supervisión docente.',
        related: [{ label: 'Recursos relacionados', section: 'Biblioteca de recursos', to: ROUTES.resources }],
    }

    return (
        <Modal labelledBy="material-detail-title" onClose={onClose}>
            {/* Cabecera fija: qué es, si está disponible y cómo se llama */}
            <div className="sticky top-0 z-10 flex flex-col gap-3 border-b border-line bg-surface px-5 pt-3 pb-4 lg:px-7 lg:pt-6">
                <span className="mx-auto h-1 w-10 rounded-full bg-line lg:hidden" aria-hidden="true" />
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <span className={`flex size-12 shrink-0 items-center justify-center rounded-lg ${style.background} ${style.color}`}>
                            <Icon name={style.icon} size={26} strokeWidth={1.4} />
                        </span>
                        <div className="flex flex-col items-start gap-1">
                            <AvailabilityBadge availability={item.availability} />
                            <span className="text-xs text-ink-soft">
                                {item.kindLabel} · {item.family} · {item.code}
                            </span>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Cerrar ficha"
                        className="flex size-10 shrink-0 items-center justify-center rounded-lg text-ink-soft hover:bg-page hover:text-ink focus-visible:outline-2 focus-visible:outline-action"
                    >
                        <Icon name="close" size={20} />
                    </button>
                </div>
                <h2
                    id="material-detail-title"
                    data-autofocus
                    tabIndex={-1}
                    className="font-display text-2xl leading-7 font-semibold text-ink outline-none lg:text-3xl lg:leading-9"
                >
                    {item.name}
                </h2>
            </div>

            <div className="flex flex-col gap-6 px-5 py-5 lg:px-7 lg:py-6">
                <DetailSection icon="target" title="Para qué sirve">
                    <p className="text-base leading-6 text-ink">{detail.summary}</p>
                </DetailSection>

                {detail.contents.length > 0 && (
                    <DetailSection icon="box" title={item.kind === 'kit' ? 'Contenido del kit' : 'Características'}>
                        <ul className="grid gap-2 sm:grid-cols-2">
                            {detail.contents.map(entry => (
                                <li key={entry} className="flex items-center gap-2 rounded-lg bg-page px-3 py-2.5 text-sm text-ink">
                                    <Icon name="tick" size={16} strokeWidth={2} className="shrink-0 text-brand-green-strong" />
                                    {entry}
                                </li>
                            ))}
                        </ul>
                    </DetailSection>
                )}

                <SafetyNote>{detail.safety}</SafetyNote>

                <DetailSection icon="book" title="Recursos relacionados">
                    <RelatedLinks links={detail.related} />
                </DetailSection>
            </div>

            {/* Pie fijo con la acción principal */}
            <div className="sticky bottom-0 flex flex-col gap-2 border-t border-line bg-surface px-5 py-4 lg:px-7">
                <div className="flex items-center justify-between gap-3 text-xs text-ink-soft">
                    {quantityInRequest > 0 ? (
                        <p className="flex items-center gap-1.5 text-sm text-brand-green-strong" role="status">
                            <Icon name="tick" size={16} strokeWidth={2} /> En su solicitud: {plural(quantityInRequest, 'unidad', 'unidades')}
                        </p>
                    ) : (
                        <span />
                    )}
                    <span>Máximo {plural(max, 'unidad', 'unidades')} por {item.kind === 'kit' ? 'kit' : 'componente'}</span>
                </div>
                <Button className="w-full" disabled={blocked !== null} onClick={() => onAdd(item)}>
                    {blocked ?? (
                        <>
                            Añadir a Mi solicitud <Icon name="plus" size={16} strokeWidth={2} />
                        </>
                    )}
                </Button>
            </div>
        </Modal>
    )
}
