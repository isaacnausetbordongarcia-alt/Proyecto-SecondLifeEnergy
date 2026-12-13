import Button from '../../../components/ui/Button'
import Icon from '../../../components/ui/Icon'
import type { CatalogItem } from '../types/catalog'
import { blockedReason } from '../utils/request-rules'
import AvailabilityBadge from './AvailabilityBadge'
import { familyStyle } from './familyStyle'

interface MaterialCardProps {
    item: CatalogItem
    /** Unidades de este material que ya hay en la solicitud. */
    quantityInRequest: number
    isOpen: boolean
    onAdd: (item: CatalogItem) => void
    onOpen: (id: number) => void
}

/**
 * Tarjeta de un kit o componente.
 * - Escritorio: botón "Añadir a solicitud +" y enlace a la ficha.
 * - Móvil: botón "Ver ficha" (ventana emergente); se añade a la solicitud desde la ficha.
 */
export default function MaterialCard({ item, quantityInRequest, isOpen, onAdd, onOpen }: MaterialCardProps) {
    const blocked = blockedReason(item, quantityInRequest)
    const style = familyStyle(item.family)

    return (
        <article
            className={`flex h-full flex-col overflow-hidden rounded-lg border bg-surface transition duration-200 hover:shadow-lg hover:shadow-ink/5 motion-safe:hover:-translate-y-0.5 ${isOpen ? 'border-action' : 'border-line hover:border-action/40'}`}
        >
            <div className={`flex h-24 items-center justify-between p-5 ${style.background}`}>
                <Icon name={style.icon} size={44} strokeWidth={1.2} className={`${style.color} lg:order-last`} />
                <div className="flex flex-col items-end gap-2 lg:items-start">
                    <p className="text-xs text-ink-soft lg:text-2xl lg:text-sle-navy">
                        {item.family} · {item.code}
                    </p>
                    <span className="h-1 w-9 rounded-sm bg-brand-green" aria-hidden="true" />
                </div>
            </div>

            <div className="flex flex-1 flex-col gap-3 p-5">
                <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-ink-soft lg:text-action">{item.kindLabel}</span>
                    <AvailabilityBadge availability={item.availability} />
                </div>
                <h3 className="font-display text-xl leading-6 font-semibold text-ink lg:text-2xl lg:leading-7">{item.name}</h3>
                <p className="min-h-10 flex-1 text-sm leading-5 text-ink-soft">{item.description}</p>
                <p className="text-xs text-ink-soft">{item.meta}</p>

                {/* Móvil */}
                <Button
                    className="w-full lg:hidden"
                    aria-haspopup="dialog"
                    onClick={() => onOpen(item.id)}
                >
                    Ver ficha
                </Button>

                {/* Escritorio */}
                <div className="hidden flex-col gap-2 lg:flex">
                    <Button
                        className="w-full font-semibold"
                        disabled={blocked !== null}
                        onClick={() => onAdd(item)}
                        aria-label={blocked ? undefined : `Añadir ${item.name} a la solicitud`}
                    >
                        {blocked ?? 'Añadir a solicitud +'}
                    </Button>
                    <button
                        type="button"
                        onClick={() => onOpen(item.id)}
                        aria-haspopup="dialog"
                        className="self-center text-sm text-action hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-action"
                    >
                        Ver ficha del material
                    </button>
                </div>
            </div>
        </article>
    )
}
