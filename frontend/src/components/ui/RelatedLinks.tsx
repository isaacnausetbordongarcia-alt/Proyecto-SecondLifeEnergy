import { Link } from 'react-router-dom'
import type { RelatedLink } from '../../types/links'
import Icon, { type IconName } from './Icon'

// Icono según la sección a la que lleva el enlace, para saber adónde vas antes de pulsar.
const SECTION_ICONS: Record<string, IconName> = {
    Catálogo: 'box',
    'Biblioteca de recursos': 'book',
    Simuladores: 'gauge',
    Foro: 'chat',
}

/** Enlaces relacionados como filas pulsables: icono de la sección, título, sección y flecha. */
export default function RelatedLinks({ links }: { links: RelatedLink[] }) {
    return (
        <ul className="flex flex-col gap-2">
            {links.map(link => (
                <li key={`${link.label}-${link.to}`}>
                    <Link
                        to={link.to}
                        className="group flex items-center gap-3 rounded-lg border border-line bg-surface p-3 transition hover:border-action/40 hover:bg-info-soft/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
                    >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-info-soft text-action">
                            <Icon name={SECTION_ICONS[link.section] ?? 'info'} size={18} />
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col">
                            <span className="text-sm leading-5 font-semibold text-ink">{link.label}</span>
                            <span className="text-xs leading-4 text-ink-soft">
                                <span className="sr-only">en </span>
                                {link.section}
                            </span>
                        </span>
                        <Icon name="arrow" size={18} className="shrink-0 text-action transition group-hover:translate-x-0.5" />
                    </Link>
                </li>
            ))}
        </ul>
    )
}
