import Icon from '../../../components/ui/Icon'
import type { FlowStep } from '../types/simulator'

const nodeTone = {
    green: 'border-sle-green/80 bg-sle-green/15 sm:min-w-20',
    blue: 'border-sle-blue/90 bg-sle-blue/20 sm:min-w-28',
} as const

interface FlowDiagramProps {
    caption: string
    steps: FlowStep[]
}

export default function FlowDiagram({ caption, steps }: FlowDiagramProps) {
    return (
        <figure
            role="img"
            aria-label={`Esquema de ejemplo: ${steps.map(step => step.label).join(', ')}`}
            className="rounded-xl bg-[radial-gradient(circle_at_50%_60%,#2d4468_0%,var(--color-sle-navy)_85%)] px-4 pt-5 pb-7 sm:px-6 sm:pb-9"
        >
            <figcaption className="flex justify-between gap-3 text-xs">
                <span className="text-sle-ink-support">{caption}</span>
                <span className="shrink-0 text-sle-green">Ejemplo</span>
            </figcaption>

            <div className="mt-6 flex flex-col items-center justify-center sm:mt-8 sm:flex-row" aria-hidden="true">
                {steps.map((step, index) => (
                    <div key={step.label} className="flex flex-col items-center sm:flex-row">
                        {index > 0 && <span className="h-4 w-0.5 bg-sle-green sm:h-0.5 sm:w-6 xl:w-10" />}
                        <span className={`flex h-20 min-w-28 flex-col items-center gap-2 rounded-xl border px-3 py-4 text-sle-surface ${nodeTone[step.tone]}`}>
                            <Icon name={step.icon} className="size-5 opacity-60" />
                            <span className="font-display text-[10px] font-semibold uppercase leading-4 tracking-wide">{step.label}</span>
                        </span>
                    </div>
                ))}
            </div>
        </figure>
    )
}
