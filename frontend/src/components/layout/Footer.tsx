import { Link } from 'react-router-dom'
import { BRAND_NAME, BRAND_TAGLINE } from '../../config/brand'
import { FOOTER_NAV } from '../../config/routes'

const [explore, community, legal] = FOOTER_NAV

function LinkColumn({ title, links, className = '' }: (typeof FOOTER_NAV)[number] & { className?: string }) {
    return (
        <nav aria-label={title} className={`flex-col gap-3 ${className}`}>
            <h2 className="text-base leading-6 font-semibold text-white lg:text-sm">{title}</h2>
            <ul className="flex flex-col gap-3">
                {links.map(link => (
                    <li key={link.to}>
                        <Link to={link.to} className="flex min-h-8 items-center text-base text-white/75 transition-colors hover:text-white hover:underline lg:min-h-0 lg:text-sm">
                            {link.label}
                        </Link>
                    </li>
                ))}
            </ul>
        </nav>
    )
}

/**
 * Pie de página.
 * - Escritorio: descripción + tres columnas (Explorar, Comunidad, Información legal).
 * - Móvil: dos columnas y, debajo, los enlaces legales en línea con los avisos.
 */
export default function Footer() {
    return (
        <footer className="border-t-4 border-brand-green-strong bg-ink text-white">
            <div className="mx-auto flex max-w-[1504px] flex-col gap-8 px-6 py-8 sm:px-8 lg:px-16 lg:pt-10">
                <div className="flex flex-col gap-8 lg:flex-row lg:gap-10">
                    <div className="flex flex-col gap-2 lg:w-96">
                        <p className="font-display text-xl leading-7 font-semibold text-white">{BRAND_NAME}</p>
                        <p className="text-sm text-brand-green lg:text-xs">{BRAND_TAGLINE}</p>
                        <p className="text-base leading-6 text-white/70">
                            Un espacio para aprender, reutilizar y compartir conocimiento sobre energía y electrónica.
                        </p>
                    </div>

                    <div className="grid flex-1 grid-cols-2 gap-6 lg:grid-cols-3 lg:gap-8">
                        <LinkColumn {...explore} className="flex" />
                        <LinkColumn {...community} className="flex" />
                        <LinkColumn {...legal} className="hidden lg:flex" />
                    </div>
                </div>

                {/* Barra inferior (solo móvil) */}
                <div className="flex flex-col gap-4 border-t border-white/15 pt-6 text-sm leading-5 text-white/60 lg:hidden">
                    <ul className="flex flex-wrap gap-x-6">
                        {legal.links.map(link => (
                            <li key={link.to}>
                                <Link to={link.to} className="flex min-h-8 items-center text-white/80 hover:text-white hover:underline">
                                    {link.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                    <div className="flex flex-col gap-3">
                        <p>© {BRAND_NAME}. Todos los derechos reservados.</p>
                        <p>Acceso solo por invitación</p>
                    </div>
                    <p>Contenido de muestra · Sin transacciones reales</p>
                </div>
            </div>
        </footer>
    )
}
