import { Link } from 'react-router-dom'
import Icon from './Icon'

interface ArrowLinkProps {
    to: string
    children: string
    /**
     * Stretches the link over its `relative` container so the whole card is clickable without nesting links.
     */
    stretched?: boolean
}

export default function ArrowLink({ to, children, stretched = false }: ArrowLinkProps) {
    return (
        <Link
            to={to}
            className={`inline-flex items-center gap-1.5 text-sm font-semibold text-action hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action ${stretched ? "after:absolute after:inset-0 after:rounded-[inherit] after:content-['']" : ''}`}
        >
            {children}
            <Icon name="arrow" size={16} className="transition-transform motion-safe:group-hover:translate-x-1" />
        </Link>
    )
}
