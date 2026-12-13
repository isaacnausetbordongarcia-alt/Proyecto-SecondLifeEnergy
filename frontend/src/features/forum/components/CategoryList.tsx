import type { ForumCategory } from '../types/forum'

interface CategoryListProps {
    categories: ForumCategory[]
    activeId: number | null
    onSelect: (id: number | null) => void
}

export default function CategoryList({ categories, activeId, onSelect }: CategoryListProps) {
    return (
        <aside aria-labelledby="forum-categories-title" className="w-full shrink-0 lg:w-72">
            <h2 id="forum-categories-title" className="mb-3 font-display text-2xl font-semibold leading-8 text-sle-text">Categorías</h2>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                {categories.map(category => {
                    const active = category.id === activeId
                    return (
                        <li key={category.id}>
                            <button
                                type="button"
                                aria-pressed={active}
                                onClick={() => onSelect(active ? null : category.id)}
                                className={`flex w-full flex-col items-start gap-2 rounded-xl border bg-white p-5 text-left transition-colors hover:border-sle-blue ${active ? 'border-sle-blue-strong ring-1 ring-sle-blue-strong' : 'border-sle-border'}`}
                            >
                                <span className="text-sm font-medium text-sle-navy">{category.name}</span>
                                {category.description && (
                                    <span className="text-sm font-medium text-sle-text-secondary">{category.description}</span>
                                )}
                            </button>
                        </li>
                    )
                })}
            </ul>
        </aside>
    )
}
