import Notice from '../../../components/ui/Notice'
import PageHeader from '../../../components/ui/PageHeader'
import RelatedLinks from '../../../components/ui/RelatedLinks'
import { ROUTES } from '../../../config/routes'
import { stagger } from '../../../utils/stagger'
import ProcessSteps from '../components/ProcessSteps'
import SimulatorCard from '../components/SimulatorCard'
import { SIMULATORS, SIMULATOR_LINKS } from '../data/simulators'

/** Página Simuladores: herramientas externas (CircuitJS1 y Wokwi) y cómo acompañarlas con la biblioteca. */
export default function SimulatorsPage() {
    return (
        <div className="flex flex-col gap-8">
            <PageHeader
                title="Simuladores"
                icon="cpu"
                tone="amber"
                description="Elija una herramienta y acompañe la simulación con una práctica de la biblioteca de recursos."
                breadcrumb={[{ label: 'Inicio', to: ROUTES.home }, { label: 'Simuladores' }]}
            />

            <Notice title="Herramientas externas">
                CircuitJS1 (Falstad) y Wokwi se abren fuera de Second Life Energy, en otra pestaña. Sus condiciones y funciones dependen de cada sitio.
            </Notice>

            <ul className="grid gap-6 lg:grid-cols-2">
                {SIMULATORS.map((simulator, index) => (
                    <li key={simulator.id} className="motion-safe:animate-fade-up" style={stagger(index)}>
                        <SimulatorCard simulator={simulator} />
                    </li>
                ))}
            </ul>

            <ProcessSteps />

            <section aria-labelledby="simulator-links-title" className="flex flex-col gap-3">
                <h2 id="simulator-links-title" className="text-sm font-semibold text-ink">Secciones relacionadas</h2>
                <div className="max-w-2xl">
                    <RelatedLinks links={SIMULATOR_LINKS} />
                </div>
            </section>
        </div>
    )
}
