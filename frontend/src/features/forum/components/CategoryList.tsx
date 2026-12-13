import type { ForumCategory } from '../../forum-category/types/forum-category'

interface CategoryListProps {
    categories: ForumCategory[]
    activeId: string
    /** Recibe el id de la categoría pulsada, o '' para quitar el filtro. */
    onSelect: (id: string) => void
}

/** Lista lateral de categorías: pulsar una filtra las conversaciones; pulsarla otra vez quita el filtro. */
export default function CategoryList({ categories, activeId, onSelect }: CategoryListProps) {
    return (
        <aside aria-labelledby="forum-categories-title" className="flex w-full shrink-0 flex-col gap-3 lg:w-72">
            <h2 id="forum-categories-title" className="font-display text-xl leading-7 font-semibold text-ink">
                Categorías
            </h2>
            {categories.length === 0 ? (
                <p className="text-sm text-ink-soft">Todavía no hay categorías.</p>
            ) : (
                <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
                    {categories.map(category => {
                        const id = String(category.id)
                        const active = id === activeId
                        return (
                            <li key={category.id}>
                                <button
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => onSelect(active ? '' : id)}
                                    className={`flex w-full flex-col items-start gap-1 rounded-lg border bg-surface p-4 text-left transition hover:border-ink/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action ${active ? 'border-ink ring-1 ring-ink' : 'border-line'}`}
                                >
                                    <span className="text-sm font-semibold text-ink">{category.name}</span>
                                    {category.description && <span className="text-sm text-ink-soft">{category.description}</span>}
                                </button>
                            </li>
                        )
                    })}
                </ul>
            )}
        </aside>
    )
}
