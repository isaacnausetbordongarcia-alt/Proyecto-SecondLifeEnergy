import Icon from './Icon'

interface QuantityStepperProps {
    value: number
    min?: number
    max: number
    /** Nombre del elemento, para que el lector de pantalla diga "Quitar una unidad de …". */
    itemLabel: string
    onChange: (value: number) => void
}

const buttonClass =
    'flex size-10 lg:size-9 items-center justify-center text-ink hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40 ' +
    'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-action'

/** Selector de cantidad "−  1  +" con límites mínimo y máximo. */
export default function QuantityStepper({ value, min = 1, max, itemLabel, onChange }: QuantityStepperProps) {
    return (
        <div className="flex h-10 items-center rounded-sm border border-line lg:h-9">
            <button
                type="button"
                className={buttonClass}
                disabled={value <= min}
                aria-label={`Quitar una unidad de ${itemLabel}`}
                onClick={() => onChange(value - 1)}
            >
                <Icon name="minus" size={16} />
            </button>
            <output className="flex size-10 lg:size-9 items-center justify-center text-base text-ink" aria-live="polite">
                {value}
            </output>
            <button
                type="button"
                className={buttonClass}
                disabled={value >= max}
                aria-label={`Añadir una unidad de ${itemLabel}`}
                onClick={() => onChange(value + 1)}
            >
                <Icon name="plus" size={16} />
            </button>
        </div>
    )
}
