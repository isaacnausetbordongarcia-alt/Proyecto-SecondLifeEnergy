import Badge from '../../../components/ui/Badge'
import { ButtonLink } from '../../../components/ui/Button'
import Icon from '../../../components/ui/Icon'
import { ROUTES } from '../../../config/routes'
import LearningPathCard from './LearningPathCard'

// Condiciones de uso que se muestran bajo los botones (texto real del proyecto, no cifras inventadas).
const TRUST = ['Consulta pública', 'Participación solo por invitación', 'Sin transacciones reales']

/**
 * Bloque principal de la portada, en azul marino: es el punto de referencia de la página
 * (lo primero que se ve) y contrasta con las secciones claras que vienen después.
 */
export default function HeroSection() {
    return (
        <section aria-labelledby="hero-title" className="relative overflow-hidden rounded-lg bg-ink px-5 py-8 text-white sm:px-8 lg:px-12 lg:py-12">
            {/* Franja de los colores de la marca en la parte superior */}
            <span className="absolute inset-x-0 top-0 flex h-1" aria-hidden="true">
                <span className="flex-1 bg-brand-green" />
                <span className="flex-1 bg-brand-blue" />
                <span className="flex-1 bg-[#e0a526]" />
            </span>

            <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,500px)] lg:gap-16">
                <div className="flex flex-col items-start gap-6">
                    <Badge tone="onDark">Un espacio para aprender</Badge>

                    <h1 id="hero-title" className="font-display text-4xl leading-11 font-semibold lg:text-5xl lg:leading-[1.15]">
                        Aprender sobre energía.{' '}
                        <span className="block text-brand-green">Explorar su segunda vida.</span>
                    </h1>

                    <p className="max-w-xl text-base leading-7 text-white/75">
                        Un espacio para consultar materiales educativos, relacionarlos con recursos y practicar con
                        simuladores. El contenido público puede consultarse sin iniciar sesión.
                    </p>

                    <div className="flex flex-col gap-2 self-stretch sm:flex-row sm:gap-3 sm:self-start">
                        <ButtonLink to={ROUTES.catalog} variant="light" className="w-full sm:w-auto">
                            Explorar catálogo
                        </ButtonLink>
                        <ButtonLink to={ROUTES.resources} variant="outlineLight" className="w-full sm:w-auto">
                            Ver recursos
                        </ButtonLink>
                    </div>

                    <ul className="flex flex-col gap-2 border-t border-white/15 pt-5 text-sm text-white/80 sm:flex-row sm:flex-wrap sm:gap-x-6">
                        {TRUST.map(item => (
                            <li key={item} className="flex items-center gap-2">
                                <Icon name="tick" size={16} className="text-brand-green" />
                                {item}
                            </li>
                        ))}
                    </ul>
                </div>

                <LearningPathCard />
            </div>
        </section>
    )
}
