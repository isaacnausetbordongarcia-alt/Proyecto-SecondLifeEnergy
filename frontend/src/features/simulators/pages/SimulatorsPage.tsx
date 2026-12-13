import PageIntro from '../../../components/layout/PageIntro'
import InfoBanner from '../../../components/ui/InfoBanner'
import { SIMULATORS } from '../data/simulators'
import SimulatorCard from '../components/SimulatorCard'
import ProcessSteps from '../components/ProcessSteps'
import SimulatorLinks from '../components/SimulatorLinks'

interface SimulatorsPageProps {
    /** Navega a otra sección pública: 'recursos', 'foro', ... */
    onNavigate: (target: string) => void
}

export default function SimulatorsPage({ onNavigate }: SimulatorsPageProps) {
    return (
        <main className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-12 lg:pb-24">
            <PageIntro
                title="Simuladores"
                description="Elige una herramienta y acompaña la simulación con una práctica de la biblioteca de recursos."
            />

            <InfoBanner title="Herramientas externas">
                CircuitJS1 (Falstad) y Wokwi se abren fuera de Second Life Energy, en otra pestaña. Sus condiciones y funciones dependen de cada sitio.
            </InfoBanner>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
                {SIMULATORS.map(simulator => (
                    <SimulatorCard key={simulator.id} simulator={simulator} onNavigate={onNavigate} />
                ))}
            </div>

            <div className="mt-8"><ProcessSteps /></div>
            <div className="mt-6"><SimulatorLinks onNavigate={onNavigate} /></div>
        </main>
    )
}
