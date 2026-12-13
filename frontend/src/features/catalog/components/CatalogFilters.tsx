import type { FormEvent } from 'react'
import Button from '../../../components/ui/Button'
import Select from '../../../components/ui/Select'
import TextField from '../../../components/ui/TextField'

export interface CatalogFilterValues {
    query: string
    kind: string // '' | 'kit' | 'component'
}

const KIND_OPTIONS = [
    { value: '', label: 'Todos' },
    { value: 'kit', label: 'Kits' },
    { value: 'component', label: 'Componentes' },
]

interface CatalogFiltersProps {
    values: CatalogFilterValues
    onSubmit: (values: CatalogFilterValues) => void
}

/** Barra de búsqueda y filtro por tipo. Los valores se aplican al pulsar "Buscar". */
export default function CatalogFilters({ values, onSubmit }: CatalogFiltersProps) {
    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        onSubmit({ query: String(data.get('q') ?? '').trim(), kind: String(data.get('tipo') ?? '') })
    }

    return (
        <form
            role="search"
            onSubmit={handleSubmit}
            className="flex flex-col gap-4 lg:flex-row lg:items-end lg:rounded-xl lg:border lg:border-line lg:bg-surface lg:p-6"
        >
            <div className="flex-1">
                <TextField
                    id="catalog-query"
                    name="q"
                    type="search"
                    label="Buscar material"
                    placeholder="Nombre del kit o componente"
                    defaultValue={values.query}
                    className="h-12"
                />
            </div>
            <Select id="catalog-kind" name="tipo" label="Tipo de material" options={KIND_OPTIONS} defaultValue={values.kind} className="lg:w-52" />
            <Button type="submit" variant="secondary" className="h-12 lg:w-32 lg:font-semibold">
                Buscar
            </Button>
        </form>
    )
}
