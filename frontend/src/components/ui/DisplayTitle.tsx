import type { ReactNode } from 'react'

interface DisplayTitleProps {
    as?: 'h1' | 'h2'
    id?: string
    children: ReactNode
    className?: string
}

/** Título grande del diseño (48 px en escritorio) que se reduce en tablet y móvil. */
export default function DisplayTitle({ as: Tag = 'h2', id, children, className = '' }: DisplayTitleProps) {
    return (
        <Tag id={id}
            className={`font-display text-3xl font-semibold leading-tight text-sle-text [overflow-wrap:anywhere] sm:text-4xl lg:text-5xl lg:leading-[56px] ${className}`}>
            {children}
        </Tag>
    )
}
