import QuantityStepper from '../../../components/ui/QuantityStepper'
import { MAX_QUANTITY, type RequestLine } from '../types/catalog'

interface RequestLineItemProps {
    line: RequestLine
    onQuantityChange: (quantity: number) => void
    onRemove: () => void
}

/** Una línea de "Mi solicitud": nombre, cantidad y botón para quitar. */
export default function RequestLineItem({ line, onQuantityChange, onRemove }: RequestLineItemProps) {
    return (
        <li className="flex flex-col gap-5 rounded-xl border border-line bg-surface p-5 lg:gap-3 lg:rounded-lg lg:bg-page lg:p-4">
            <p className="font-display text-base leading-5 font-semibold text-ink lg:font-sans lg:leading-6 lg:font-normal">{line.name}</p>
            <div className="flex items-center justify-between">
                <QuantityStepper
                    value={line.quantity}
                    max={MAX_QUANTITY[line.kind]}
                    itemLabel={line.name}
                    onChange={onQuantityChange}
                />
                <button
                    type="button"
                    onClick={onRemove}
                    className="text-sm text-action hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
                    aria-label={`Quitar ${line.name} de la solicitud`}
                >
                    Quitar
                </button>
            </div>
            {line.kind === 'kit' && <p className="text-xs text-ink-soft">Máximo 1 unidad por kit.</p>}
        </li>
    )
}
