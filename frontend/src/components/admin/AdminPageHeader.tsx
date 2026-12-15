import type { ReactNode } from 'react'
import Button from '../ui/Button'
import Icon from '../ui/Icon'

interface AdminPageHeaderProps {
    section: string
    title: string
    description: string
    loading: boolean
    onRefresh: () => void
    action?: ReactNode
}

export default function AdminPageHeader({ section, title, description, loading, onRefresh, action }: AdminPageHeaderProps) {
    return (
        <header className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-2">
                <p className="text-xs font-semibold tracking-[0.12em] text-ink-soft uppercase">Administración · {section}</p>
                <h1 className="font-display text-3xl font-semibold text-ink lg:text-4xl">{title}</h1>
                <p className="max-w-2xl text-sm leading-6 text-ink-soft">{description}</p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
                <Button variant="secondary" onClick={onRefresh} disabled={loading} className="h-10 rounded-md">
                    <Icon name="refresh" size={16} className={loading ? 'motion-safe:animate-spin' : ''} />
                    Actualizar
                </Button>
                {action}
            </div>
        </header>
    )
}
