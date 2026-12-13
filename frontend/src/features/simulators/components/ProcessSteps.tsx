import DisplayTitle from '../../../components/ui/DisplayTitle'
import { PROCESS_STEPS } from '../data/simulators'

const tileTone = {
    green: 'bg-sle-success-bg text-sle-green-strong',
    blue: 'bg-sle-info-bg text-sle-blue-strong',
    navy: 'bg-sle-navy text-sle-green',
} as const

export default function ProcessSteps() {
    return (
        <section aria-labelledby="process-title" className="rounded-xl border border-sle-border-subtle bg-sle-surface p-5 sm:p-7">
            <DisplayTitle id="process-title">Antes, durante y después de simular</DisplayTitle>
            <ol className="mt-6 grid gap-6 lg:grid-cols-3 lg:gap-8">
                {PROCESS_STEPS.map(step => (
                    <li key={step.number} className="flex gap-4">
                        <span className={`flex size-14 shrink-0 items-center justify-center rounded-xl font-display text-2xl font-semibold ${tileTone[step.tone]}`}>
                            {step.number}
                        </span>
                        <div className="space-y-2">
                            <h3 className="font-display text-2xl font-semibold leading-8 text-sle-navy">{step.title}</h3>
                            <p className="text-base text-sle-text-secondary">{step.text}</p>
                        </div>
                    </li>
                ))}
            </ol>
        </section>
    )
}
