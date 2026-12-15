import { NavLink } from 'react-router-dom'
import { MAIN_NAV, SECTION_TONE } from '../../config/routes'
import { SECTION_THEME } from '../ui/sectionTheme'

interface MainNavProps {
    orientation?: 'horizontal' | 'vertical'
    onNavigate?: () => void
}

export default function MainNav({ orientation = 'horizontal', onNavigate }: MainNavProps) {
    const horizontal = orientation === 'horizontal'

    return (
        <nav aria-label="Principal">
            <ul className={horizontal ? 'flex items-center gap-6' : 'flex flex-col gap-1'}>
                {MAIN_NAV.map(({ to, label }) => (
                    <li key={to}>
                        <NavLink
                            to={to}
                            end
                            onClick={onNavigate}
                            className={({ isActive }) =>
                                [
                                    'flex text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action',
                                    horizontal
                                        ? 'h-24 items-center border-b-[3px] transition-colors'
                                        : 'rounded-lg px-3 py-3',
                                    isActive
                                        ? horizontal ? SECTION_THEME[SECTION_TONE[to] ?? 'blue'].nav : `font-semibold ${SECTION_THEME[SECTION_TONE[to] ?? 'blue'].soft}`
                                        : horizontal ? 'border-transparent text-ink hover:text-action' : 'text-ink hover:bg-page',
                                ].join(' ')
                            }
                        >
                            {label}
                        </NavLink>
                    </li>
                ))}
            </ul>
        </nav>
    )
}
