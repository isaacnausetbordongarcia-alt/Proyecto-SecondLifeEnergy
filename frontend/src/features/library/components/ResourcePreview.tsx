interface ResourcePreviewProps {
    kicker: string
    title: string
    steps: string[]
}

/** Miniatura verde de la guía: título, esquema ☀ → ⊕ y pasos numerados. */
export default function ResourcePreview({ kicker, title, steps }: ResourcePreviewProps) {
    return (
        <div className="flex flex-col gap-5 rounded-xl border border-line bg-success-soft p-5 lg:gap-4 lg:rounded-lg lg:border-0" aria-hidden="true">
            <p className="text-xs text-ink-soft">{kicker}</p>
            <p className="font-display text-2xl leading-7 font-semibold text-ink">{title}</p>
            <div className="flex h-16 items-center justify-center gap-4 font-display lg:h-20 lg:gap-3">
                <span className="text-2xl text-brand-green-strong">☀</span>
                <span className="text-xl text-action">→</span>
                <span className="text-2xl text-action">⊕</span>
            </div>
            {steps.length > 0 && (
                <ol className="list-inside list-decimal text-xs leading-5 text-ink lg:text-sm lg:leading-normal">
                    {steps.map(step => <li key={step}>{step}</li>)}
                </ol>
            )}
            <p className="text-xs text-ink-soft">Con supervisión docente</p>
        </div>
    )
}
