import { BrandMark } from './SiteHeader'

const COLUMNS: { title: string; links: string[] }[] = [
    { title: 'Explorar', links: ['Inicio', 'Catálogo', 'Biblioteca de recursos', 'Simuladores'] },
    { title: 'Comunidad', links: ['Foro', 'Proyecto y contacto', 'Ayuda'] },
    { title: 'Información legal', links: ['Privacidad', 'Términos de uso', 'Cookies'] },
]

export default function SiteFooter() {
    return (
        <footer className="border-t-4 border-sle-green bg-sle-navy">
            <div className="mx-auto max-w-7xl px-6 pt-14 lg:px-12">
                <div className="grid gap-10 pb-10 md:grid-cols-2 lg:grid-cols-[24rem_repeat(3,1fr)]">
                    <div className="space-y-4">
                        <BrandMark inverted />
                        <p className="max-w-xs text-base text-sle-ink-support">
                            Un espacio para aprender, reutilizar y compartir conocimiento sobre energía y electrónica.
                        </p>
                    </div>
                    {COLUMNS.map(({ title, links }) => (
                        <nav key={title} aria-label={title}>
                            <h2 className="mb-4 text-sm font-medium text-white">{title}</h2>
                            <ul className="space-y-3">
                                {links.map(link => (
                                    <li key={link}>
                                        <a href="#" onClick={event => event.preventDefault()} className="text-base text-sle-ink-support hover:text-white">
                                            {link}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </nav>
                    ))}
                </div>
                <div className="flex flex-wrap justify-between gap-2 border-t border-white/20 py-5 text-xs text-sle-ink-support">
                    <span>© Second Life Energy · Contenido de muestra · Sin transacciones reales</span>
                    <span>Acceso solo por invitación</span>
                </div>
            </div>
        </footer>
    )
}
