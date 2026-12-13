import ArrowLink from '../../../components/ui/ArrowLink'
import Icon, { type IconName } from '../../../components/ui/Icon'
import { SECTION_THEME } from '../../../components/ui/sectionTheme'
import { SECTION_TONE } from '../../../config/routes'

export interface FeatureCardProps {
    icon: IconName
    title: string
    description: string
    linkLabel: string
    to: string
}

/**
 * Tarjeta de acceso a una sección. Lleva el color de esa sección (el mismo que su cabecera y
 * su enlace del menú). Toda la tarjeta es pulsable y se eleva ligeramente al pasar el ratón.
 */
export default function FeatureCard({ icon, title, description, linkLabel, to }: FeatureCardProps) {
    const theme = SECTION_THEME[SECTION_TONE[to] ?? 'blue']

    return (
        <article className="group relative flex h-full flex-col items-start gap-4 overflow-hidden rounded-lg border border-line bg-surface p-5 pt-6 transition duration-200 hover:border-ink/20 hover:shadow-lg hover:shadow-ink/5 motion-safe:hover:-translate-y-0.5 lg:p-6 lg:pt-7">
            <span className={`absolute inset-x-0 top-0 h-1 ${theme.bar}`} aria-hidden="true" />
            <span className={`flex size-10 items-center justify-center rounded-md transition-colors ${theme.soft}`}>
                <Icon name={icon} size={22} />
            </span>
            <h3 className="font-display text-xl leading-7 font-semibold text-ink">{title}</h3>
            <p className="flex-1 text-sm leading-6 text-ink-soft">{description}</p>
            <ArrowLink to={to} stretched>
                {linkLabel}
            </ArrowLink>
        </article>
    )
}
