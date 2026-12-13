import type { Session } from '../../services/session'

export interface NavItem {
    id: string
    label: string
}

export const MAIN_NAV: NavItem[] = [
    { id: 'inicio', label: 'Inicio' },
    { id: 'catalogo', label: 'Catálogo' },
    { id: 'recursos', label: 'Biblioteca de recursos' },
    { id: 'simuladores', label: 'Simuladores' },
    { id: 'foro', label: 'Foro' },
    { id: 'proyecto', label: 'Proyecto y contacto' },
]

interface SiteHeaderProps {
    activeId: string
    session: Session | null
    onNavigate?: (id: string) => void
    onLogin: () => void
    onLogout: () => void
}

export function BrandMark({ inverted = false }: { inverted?: boolean }) {
    return (
        <div className="flex items-center gap-3">
            <span className={`flex size-10 items-center justify-center rounded-xl ${inverted ? 'bg-sle-surface' : ''}`}>
                <img src="/favicon.svg" alt="" className="h-8 w-6" />
            </span>
            <span className="leading-tight">
                <span className={`block font-display text-base font-bold ${inverted ? 'text-white' : 'text-sle-text'}`}>
                    Second Life Energy
                </span>
                <span className={`block text-xs ${inverted ? 'text-sle-green' : 'text-sle-green-strong'}`}>
                    Aprender. Reutilizar. Transformar.
                </span>
            </span>
        </div>
    )
}

export default function SiteHeader({ activeId, session, onNavigate, onLogin, onLogout }: SiteHeaderProps) {
    return (
        <header className="border-b border-sle-border bg-sle-surface">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-9 gap-y-2 px-6 py-4 lg:px-12">
                <BrandMark />

                <nav aria-label="Principal" className="order-last flex w-full flex-wrap gap-0.5 lg:order-none lg:w-auto lg:flex-1">
                    {MAIN_NAV.map(({ id, label }) => {
                        const active = id === activeId
                        return (
                            <button
                                key={id}
                                type="button"
                                aria-current={active ? 'page' : undefined}
                                onClick={() => onNavigate?.(id)}
                                className={`h-10 rounded-lg px-3 text-sm font-medium transition-colors hover:bg-sle-base ${active ? 'text-sle-blue-strong' : 'text-sle-text-secondary'}`}
                            >
                                {label}
                            </button>
                        )
                    })}
                </nav>

                {session ? (
                    <div className="flex flex-col items-end">
                        <button type="button" onClick={onLogout} className="text-sm font-medium text-sle-blue-strong hover:underline">
                            Cerrar sesión
                        </button>
                        <span className="text-xs text-sle-text-secondary">{session.username}</span>
                    </div>
                ) : (
                    <div className="flex flex-col items-end">
                        <button type="button" onClick={onLogin} className="text-sm font-medium text-sle-blue-strong hover:underline">
                            Iniciar sesión
                        </button>
                        <span className="text-xs text-sle-text-secondary">Solo por invitación</span>
                    </div>
                )}
            </div>
        </header>
    )
}
