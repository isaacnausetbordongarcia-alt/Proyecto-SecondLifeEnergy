import type { ReactNode } from 'react'
import Icon, { type IconName } from './Icon'

interface DetailSectionProps {
    icon: IconName
    title: string
    children: ReactNode
}

/** Bloque de una ficha con icono y título ("Objetivo", "Paso a paso"…), para escanear el contenido de un vistazo. */
export default function DetailSection({ icon, title, children }: DetailSectionProps) {
    return (
        <section className="flex flex-col gap-3">
            <h3 className="flex items-center gap-2 font-display text-lg leading-6 font-semibold text-ink">
                <Icon name={icon} size={20} className="text-action" />
                {title}
            </h3>
            {children}
        </section>
    )
}
