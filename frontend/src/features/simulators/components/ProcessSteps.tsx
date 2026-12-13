import { PROCESS_STEPS } from '../data/simulators'

const tones = {
    green: 'bg-success-soft text-brand-green-strong',
    blue: 'bg-info-soft text-action',
    navy: 'bg-ink text-brand-green',
}

/** "Antes, durante y después de simular": tres pasos numerados. */
export default function ProcessSteps() {
    return (
        <section aria-labelledby="process-title" className="flex flex-col gap-6 rounded-lg border border-line bg-surface p-5 lg:p-8">
            <h2 id="process-title" className="font-display text-2xl leading-8 font-semibold text-ink lg:text-3xl">
                Antes, durante y después de simular
            </h2>
            <ol className="grid gap-6 lg:grid-cols-3 lg:gap-8">
                {PROCESS_STEPS.map((step, index) => (
                    <li key={step.title} className="flex gap-4">
                        <span className={`flex size-12 shrink-0 items-center justify-center rounded-lg font-display text-xl font-semibold ${tones[step.tone]}`}>
                            {String(index + 1).padStart(2, '0')}
                        </span>
                        <div className="flex flex-col gap-1">
                            <h3 className="font-display text-lg leading-7 font-semibold text-ink">{step.title}</h3>
                            <p className="text-sm leading-6 text-ink-soft">{step.text}</p>
                        </div>
                    </li>
                ))}
            </ol>
        </section>
    )
}
