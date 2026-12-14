import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { MAIN_NAV, ROUTES, SECTION_TONE } from '../../config/routes'
import Icon from '../ui/Icon'
import { SECTION_THEME } from '../ui/sectionTheme'
import Logo from './Logo'
import MainNav from './MainNav'

function LoginLink() {
    return (
        <div className="flex flex-col items-end gap-0.5 xl:gap-1">
            <Link
                to={ROUTES.login}
                className="text-sm font-semibold text-action hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
            >
                Iniciar sesión
            </Link>
            <span className="text-xs text-ink-soft">Solo por invitación</span>
        </div>
    )
}

export default function Header() {
    const { pathname } = useLocation()
    // Remember which page the menu was opened on: any navigation closes it without needing an effect.
    const [openAt, setOpenAt] = useState<string | null>(null)
    const open = openAt === pathname
    const close = () => setOpenAt(null)
    const current = MAIN_NAV.find(item => item.to === pathname)

    useEffect(() => {
        if (!open) return
        const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpenAt(null)
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [open])

    return (
        <header className="border-b border-line bg-surface">
            <div className="mx-auto flex h-16 max-w-[1504px] items-center gap-8 pr-1 pl-5 sm:px-8 lg:px-16 xl:h-24">
                <div className="shrink-0">
                    <Logo />
                </div>

                <div className="hidden xl:block">
                    <MainNav />
                </div>

                <div className="ml-auto hidden xl:block">
                    <LoginLink />
                </div>

                <button
                    type="button"
                    className="mr-3 ml-auto flex size-11 items-center justify-center rounded-lg border border-line text-sle-navy focus-visible:outline-2 focus-visible:outline-action xl:hidden"
                    aria-expanded={open}
                    aria-controls="mobile-menu"
                    aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
                    onClick={() => setOpenAt(open ? null : pathname)}
                >
                    <Icon name={open ? 'close' : 'menu'} size={20} strokeWidth={1.7} />
                </button>
            </div>

            <div className="flex items-center justify-between border-t border-line px-5 py-3 sm:px-8 xl:hidden">
                <span className={`flex items-center gap-2 text-sm font-semibold ${SECTION_THEME[SECTION_TONE[pathname] ?? 'blue'].text}`}>
                    {current && <span className={`size-2 rounded-full ${SECTION_THEME[SECTION_TONE[pathname] ?? 'blue'].bar}`} aria-hidden="true" />}
                    {current?.label}
                </span>
                <LoginLink />
            </div>

            {open && (
                <div id="mobile-menu" className="border-t border-line px-5 py-4 sm:px-8 xl:hidden">
                    <MainNav orientation="vertical" onNavigate={close} />
                </div>
            )}
        </header>
    )
}
