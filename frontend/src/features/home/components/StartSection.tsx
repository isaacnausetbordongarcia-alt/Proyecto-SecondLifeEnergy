import Icon from '../../../components/ui/Icon'
import { ROUTES } from '../../../config/routes'
import { stagger } from '../../../utils/stagger'
import FeatureCard, { type FeatureCardProps } from './FeatureCard'

// El contenido va en datos y las tarjetas solo lo pintan: añadir una sección es añadir un objeto.
const FEATURES: FeatureCardProps[] = [
    {
        icon: 'box',
        title: 'Catálogo',
        description: 'Kits y componentes disponibles, con su ficha y la posibilidad de solicitarlos para un proyecto.',
        linkLabel: 'Explorar materiales',
        to: ROUTES.catalog,
    },
    {
        icon: 'book',
        title: 'Biblioteca de recursos',
        description: 'Guías, documentos PDF, vídeos y actividades relacionadas con los materiales.',
        linkLabel: 'Consultar recursos',
        to: ROUTES.resources,
    },
    {
        icon: 'cpu',
        title: 'Simuladores',
        description: 'Práctica de circuitos con CircuitJS1 (Falstad) y Wokwi en sus sitios externos.',
        linkLabel: 'Elegir simulador',
        to: ROUTES.simulators,
    },
]

const SECONDARY: FeatureCardProps[] = [
    {
        icon: 'chat',
        title: 'Foro de preguntas',
        description: 'Preguntas y respuestas de la comunidad. Para abrir un hilo o responder se requiere una cuenta invitada.',
        linkLabel: 'Leer el foro',
        to: ROUTES.forum,
    },
    {
        icon: 'clipboard',
        title: 'Proyecto y contacto',
        description: 'Información sobre el proyecto, formulario de consultas y acceso con una invitación existente.',
        linkLabel: 'Conocer el proyecto',
        to: ROUTES.project,
    },
]

/** Sección "¿Por dónde desea empezar?" con los accesos a cada área. */
export default function StartSection() {
    return (
        <section aria-labelledby="start-title" className="flex flex-col gap-5 lg:gap-6">
            <div className="flex flex-col items-start gap-3 border-b border-line pb-4 lg:flex-row lg:items-end lg:justify-between">
                <h2 id="start-title" className="font-display text-2xl leading-8 font-semibold text-ink lg:text-3xl">
                    ¿Por dónde desea empezar?
                </h2>
                <p className="flex items-center gap-2 text-sm text-ink-soft">
                    <Icon name="info" size={16} className="text-action" />
                    Contenido de consulta pública
                </p>
            </div>

            <ul className="grid gap-5 md:grid-cols-3 lg:gap-6">
                {FEATURES.map((feature, index) => (
                    <li key={feature.title} className="motion-safe:animate-fade-up" style={stagger(index + 1)}>
                        <FeatureCard {...feature} />
                    </li>
                ))}
            </ul>

            <ul className="grid gap-5 md:grid-cols-2 lg:gap-6">
                {SECONDARY.map((item, index) => (
                    <li key={item.title} className="motion-safe:animate-fade-up" style={stagger(index + 4)}>
                        <FeatureCard {...item} />
                    </li>
                ))}
            </ul>
        </section>
    )
}
