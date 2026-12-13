/** Pasos numerados (1, 2, 3…) con el número en un recuadro verde. Se usa en Inicio y en los recursos. */
export default function StepList({ steps }: { steps: string[] }) {
    return (
        <ol className="flex flex-col gap-3">
            {steps.map((step, index) => (
                <li key={step} className="flex items-center gap-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-success-soft text-sm font-semibold text-brand-green-strong">
                        {index + 1}
                    </span>
                    <span className="text-sm leading-5 text-ink">{step}</span>
                </li>
            ))}
        </ol>
    )
}
