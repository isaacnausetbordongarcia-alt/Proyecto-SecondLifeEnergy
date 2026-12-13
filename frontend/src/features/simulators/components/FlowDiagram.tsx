import Icon from '../../../components/ui/Icon'
import type { FlowStep } from '../types/simulator'

const tones = {
    green: 'border-brand-green text-brand-green',
    blue: 'border-brand-blue text-brand-blue',
}

interface FlowDiagramProps {
    caption: string
    steps: FlowStep[]
}

/** Esquema oscuro de ejemplo con las cajas del proceso unidas por una línea verde. */
export default function FlowDiagram({ caption, steps }: FlowDiagramProps) {
    return (
        <figure
            role="img"
            aria-label={`Esquema de ejemplo: ${steps.map(step => step.label).join(', ')}`}
            className="flex flex-col gap-6 rounded-lg bg-ink p-4 lg:p-5"
        >
            <figcaption className="flex justify-between gap-3 text-[10px] tracking-wide uppercase lg:text-xs">
                <span className="text-info-soft">{caption}</span>
                <span className="shrink-0 text-brand-green">Ejemplo</span>
            </figcaption>

            <div className="flex flex-col items-stretch sm:flex-row sm:items-center sm:justify-center" aria-hidden="true">
                {steps.map((step, index) => (
                    <div key={step.label} className="flex flex-col items-center sm:flex-1 sm:flex-row">
                        {index > 0 && <span className="h-4 w-0.5 bg-brand-green sm:h-0.5 sm:w-6 sm:shrink-0" />}
                        <span className={`flex h-12 w-full items-center justify-center gap-2 rounded-md sm:h-20 sm:flex-col border bg-white/5 px-3 ${tones[step.tone]}`}>
                            <Icon name={step.icon} size={20} />
                            <span className="font-display text-[10px] leading-4 font-semibold tracking-wide text-white uppercase">{step.label}</span>
                        </span>
                    </div>
                ))}
            </div>
        </figure>
    )
}
