import type { FormEvent } from 'react'
import Icon from '../../../components/ui/Icon'
import type { ForumCategory } from '../types/forum'
import OutlineButton from './OutlineButton'

interface ForumToolbarProps {
    categories: ForumCategory[]
    categoryId: number | null
    query: string
    canCreate: boolean
    onQueryChange: (value: string) => void
    onCategoryChange: (id: number | null) => void
    onSearch: () => void
    onNewThread: () => void
}

const fieldClass = 'h-12 w-full rounded-lg border border-sle-border-subtle bg-sle-surface text-base text-sle-text outline-none focus:border-sle-blue-strong focus:ring-2 focus:ring-sle-info-bg'

export default function ForumToolbar({
    categories, categoryId, query, canCreate,
    onQueryChange, onCategoryChange, onSearch, onNewThread,
}: ForumToolbarProps) {
    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        onSearch()
    }

    return (
        <form role="search" onSubmit={submit} className="flex flex-wrap items-end gap-4">
            <div className="w-full min-w-0 flex-[1.5] space-y-2 sm:min-w-64 sm:w-auto">
                <label htmlFor="forum-search" className="block text-sm font-medium text-sle-text">Buscar en el foro</label>
                <div className="relative">
                    <Icon name="search" className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-sle-text-secondary" />
                    <input
                        id="forum-search" type="search" value={query}
                        onChange={event => onQueryChange(event.target.value)}
                        className={`${fieldClass} pr-4 pl-10`}
                    />
                </div>
            </div>

            <div className="w-full space-y-2 sm:w-80">
                <label htmlFor="forum-topic" className="block text-sm font-medium text-sle-text">Tema</label>
                <div className="relative">
                    <select
                        id="forum-topic" value={categoryId ?? ''}
                        onChange={event => onCategoryChange(event.target.value ? Number(event.target.value) : null)}
                        className={`${fieldClass} appearance-none pr-10 pl-4`}
                    >
                        <option value="">Todos los temas</option>
                        {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
                    </select>
                    <Icon name="chevron-down" className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-sle-text" />
                </div>
            </div>

            <OutlineButton type="submit" className="w-full sm:w-auto">Buscar</OutlineButton>

            <OutlineButton onClick={onNewThread} className="w-full sm:w-auto">
                <Icon name={canCreate ? 'plus' : 'lock'} />
                {canCreate ? 'Nuevo hilo' : 'Nuevo hilo · Acceso requerido'}
            </OutlineButton>
        </form>
    )
}
