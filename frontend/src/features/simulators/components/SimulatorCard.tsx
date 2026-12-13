import Icon from '../../../components/ui/Icon'
import DisplayTitle from '../../../components/ui/DisplayTitle'
import type { Simulator } from '../types/simulator'
import FlowDiagram from './FlowDiagram'

interface SimulatorCardProps {
    simulator: Simulator
    onNavigate: (target: string) => void
}

export default function SimulatorCard({ simulator, onNavigate }: SimulatorCardProps) {
    const titleId = `simulator-${simulator.id}`
    return (
        <article aria-labelledby={titleId} className="flex flex-col gap-5 rounded-xl border border-sle-border-subtle bg-sle-surface p-5 sm:p-7">
            <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <DisplayTitle id={titleId}>{simulator.name}</DisplayTitle>
                <span className="shrink-0 rounded-full bg-sle-success-bg px-5 py-1 text-xs text-sle-green-strong">Externo</span>
            </header>

            <FlowDiagram caption={simulator.flowCaption} steps={simulator.steps} />

            <p className="text-base text-sle-text">{simulator.description}</p>

            <p className="flex items-center gap-2 break-all text-xs text-sle-text-secondary">
                <Icon name="globe" className="size-3.5 shrink-0" />
                {simulator.host} · Enlace externo
            </p>

            <a
                href={simulator.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 w-full items-center justify-center sm:w-fit gap-2 rounded-lg bg-sle-blue-strong px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-sle-navy"
            >
                {simulator.cta}
                <Icon name="arrow-up-right" />
                <span className="sr-only">(se abre en otra pestaña)</span>
            </a>

            <div className="mt-auto flex flex-col gap-2 border-t border-sle-border pt-5">
                <span className="text-xs text-sle-text-secondary">Práctica de ejemplo</span>
                <h3 className="font-display text-2xl font-semibold leading-8 text-sle-navy">{simulator.practice.title}</h3>
                <button
                    type="button"
                    onClick={() => onNavigate(simulator.practice.target)}
                    className="inline-flex w-fit max-w-full items-start gap-1 text-left text-sm font-medium text-sle-blue-strong hover:underline"
                >
                    {simulator.practice.link}
                    <Icon name="arrow-right" className="mt-0.5 size-3.5 shrink-0" />
                </button>
            </div>
        </article>
    )
}
