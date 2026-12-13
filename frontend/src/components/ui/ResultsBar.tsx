interface ResultsBarProps {
    /** Texto del recuento, p. ej. "6 recursos · Acceso público". */
    summary: string
    showClear: boolean
    onClear: () => void
}

/** Línea bajo los filtros con el número de resultados y "Limpiar filtros". */
export default function ResultsBar({ summary, showClear, onClear }: ResultsBarProps) {
    return (
        <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <p className="text-xs leading-5 text-ink-soft sm:text-sm" aria-live="polite">{summary}</p>
            {showClear && (
                <button
                    type="button"
                    onClick={onClear}
                    className="text-sm text-action hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
                >
                    Limpiar filtros
                </button>
            )}
        </div>
    )
}
