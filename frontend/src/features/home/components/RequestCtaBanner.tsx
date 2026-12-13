import { ButtonLink } from '../../../components/ui/Button'
import Icon from '../../../components/ui/Icon'
import { ROUTES } from '../../../config/routes'

/** Bloque final de la portada: acceso a la solicitud de materiales (simulada). */
export default function RequestCtaBanner() {
    return (
        <section
            aria-labelledby="cta-title"
            className="flex flex-col items-start gap-6 rounded-lg border border-brand-green/40 border-l-4 border-l-brand-green-strong bg-success-soft px-5 py-6 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-10 lg:py-8"
        >
            <div className="flex max-w-2xl flex-col gap-2">
                <h2 id="cta-title" className="font-display text-2xl leading-8 font-semibold text-ink">
                    Solicitud de materiales para proyectos
                </h2>
                <p className="text-base leading-6 text-ink-soft">
                    Seleccione kits y componentes del catálogo y prepare una solicitud.
                </p>
                <p className="flex items-center gap-2 text-xs text-ink-soft">
                    <Icon name="info" size={14} className="text-action" /> Se trata de una simulación: no se realiza ninguna compra, reserva ni envío.
                </p>
            </div>
            <ButtonLink to={ROUTES.catalog} className="w-full shrink-0 sm:w-auto">
                Ir al catálogo
            </ButtonLink>
        </section>
    )
}
