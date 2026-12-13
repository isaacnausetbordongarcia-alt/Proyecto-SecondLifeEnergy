import ArrowLink from '../../../components/ui/ArrowLink'
import Badge from '../../../components/ui/Badge'
import { ButtonAnchor } from '../../../components/ui/Button'
import Icon from '../../../components/ui/Icon'
import type { Simulator } from '../types/simulator'
import FlowDiagram from './FlowDiagram'

/** Tarjeta de un simulador externo: esquema, descripción, enlace al sitio y práctica relacionada. */
export default function SimulatorCard({ simulator }: { simulator: Simulator }) {
    const titleId = `simulator-${simulator.id}`

    return (
        <article
            aria-labelledby={titleId}
            className="flex h-full flex-col gap-5 overflow-hidden rounded-lg border border-line border-t-4 border-t-[#c98a00] bg-surface p-5 transition motion-safe:hover:-translate-y-0.5 hover:shadow-lg hover:shadow-ink/5 lg:p-6"
        >
            <header className="flex flex-wrap items-center justify-between gap-3">
                <h2 id={titleId} className="font-display text-2xl leading-8 font-semibold text-ink">
                    {simulator.name}
                </h2>
                <Badge tone="neutral">Externo</Badge>
            </header>

            <FlowDiagram caption={simulator.flowCaption} steps={simulator.steps} />

            <p className="text-base leading-6 text-ink">{simulator.description}</p>

            <p className="flex items-center gap-2 text-xs text-ink-soft">
                <Icon name="external" size={14} className="shrink-0" />
                {simulator.host} · Sitio externo
            </p>

            <ButtonAnchor href={simulator.url} external className="w-full sm:w-fit">
                {simulator.cta}
                <Icon name="external" size={16} />
                <span className="sr-only">(se abre en otra pestaña)</span>
            </ButtonAnchor>

            <div className="mt-auto flex flex-col gap-2 border-t border-line pt-5">
                <span className="text-xs text-ink-soft uppercase">Práctica de ejemplo</span>
                <h3 className="font-display text-lg leading-7 font-semibold text-ink">{simulator.practice.title}</h3>
                <ArrowLink to={simulator.practice.to}>{simulator.practice.label}</ArrowLink>
            </div>
        </article>
    )
}
