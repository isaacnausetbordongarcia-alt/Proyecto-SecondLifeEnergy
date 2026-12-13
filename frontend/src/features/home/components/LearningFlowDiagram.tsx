import Icon, { type IconName } from '../../../components/ui/Icon'

interface Step {
    label: string
    icon: IconName
    accent: 'green' | 'blue'
}

const STEPS: Step[] = [
    { label: 'PANEL', icon: 'sun', accent: 'green' },
    { label: 'CIRCUITO', icon: 'circuit', accent: 'blue' },
    { label: 'MEDIDA', icon: 'gauge', accent: 'green' },
]

const accents = {
    green: 'border-brand-green text-brand-green',
    blue: 'border-brand-blue text-brand-blue',
}

/**
 * Esquema oscuro "Generación / Circuito / Medida" de la tarjeta del hero.
 * En móvil las cajas ocupan todo el ancho y "APRENDE" pasa abajo.
 */
export default function LearningFlowDiagram() {
    return (
        <div className="flex flex-col gap-5 rounded-lg bg-ink p-4 lg:h-40 lg:p-5" aria-hidden="true">
            <div className="flex justify-between text-[10px] lg:text-xs">
                <span className="tracking-wide text-info-soft lg:tracking-wider">GENERACIÓN / CIRCUITO / MEDIDA</span>
                <span className="hidden text-brand-green lg:inline">APRENDE</span>
            </div>
            <div className="flex flex-1 items-center justify-center">
                {STEPS.map((step, index) => (
                    <div key={step.label} className="flex flex-1 items-center lg:flex-none">
                        {index > 0 && (
                            // Conector con un destello que lo recorre (la energía pasa de un paso al siguiente)
                            <span className="relative h-0.5 w-4 shrink-0 overflow-hidden bg-brand-green/60 lg:w-11">
                                <span
                                    className="absolute inset-y-0 left-0 hidden w-1/3 bg-white motion-safe:block motion-safe:animate-flow"
                                    style={{ animationDelay: `${index * 0.6}s` }}
                                />
                            </span>
                        )}
                        <div
                            className={`flex h-20 flex-1 flex-col items-center justify-center gap-2 rounded-lg border lg:w-20 lg:flex-none lg:rounded-xl ${accents[step.accent]}`}
                        >
                            <Icon name={step.icon} size={28} strokeWidth={1.5} />
                            <span className="text-[10px] text-info-soft lg:text-xs">{step.label}</span>
                        </div>
                    </div>
                ))}
            </div>
            <span className="text-[10px] text-brand-green lg:hidden">APRENDE</span>
        </div>
    )
}
