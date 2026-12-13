import type { FormEvent } from 'react'
import Button from '../../../components/ui/Button'
import Select from '../../../components/ui/Select'
import TextField from '../../../components/ui/TextField'
import type { ForumCategory } from '../../forum-category/types/forum-category'

export interface ForumFilterValues {
    q: string
    tema: string
}

interface ForumFiltersProps {
    values: ForumFilterValues
    categories: ForumCategory[]
    onSubmit: (values: ForumFilterValues) => void
}

/** Buscador del foro + filtro por tema. Se aplica al pulsar "Buscar". */
export default function ForumFilters({ values, categories, onSubmit }: ForumFiltersProps) {
    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        onSubmit({ q: String(data.get('q') ?? '').trim(), tema: String(data.get('tema') ?? '') })
    }

    const options = [
        { value: '', label: 'Todos los temas' },
        ...categories.map(category => ({ value: String(category.id), label: category.name })),
    ]

    return (
        <form
            role="search"
            onSubmit={handleSubmit}
            className="flex flex-col gap-4 lg:flex-row lg:items-end lg:rounded-xl lg:border lg:border-line lg:bg-surface lg:p-6"
        >
            <div className="flex-1">
                <TextField
                    id="forum-query"
                    name="q"
                    type="search"
                    label="Buscar en el foro"
                    placeholder="Título o contenido de la pregunta"
                    defaultValue={values.q}
                    className="h-12"
                />
            </div>
            <Select id="forum-topic" name="tema" label="Tema" options={options} defaultValue={values.tema} className="lg:w-64" />
            <Button type="submit" variant="secondary" className="h-12 lg:w-32 lg:font-semibold">
                Buscar
            </Button>
        </form>
    )
}
