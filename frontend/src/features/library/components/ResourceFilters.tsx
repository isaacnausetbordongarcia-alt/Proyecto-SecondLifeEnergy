import type { FormEvent } from 'react'
import Button from '../../../components/ui/Button'
import Select from '../../../components/ui/Select'
import TextField from '../../../components/ui/TextField'
import { FORMAT_LABELS } from '../types/library'

export interface ResourceFilterValues {
    q: string
    formato: string
    material: string
}

const FORMAT_OPTIONS = [
    { value: '', label: 'Todos los formatos' },
    ...Object.entries(FORMAT_LABELS).map(([value, label]) => ({ value, label })),
]

interface ResourceFiltersProps {
    values: ResourceFilterValues
    materials: string[]
    onSubmit: (values: ResourceFilterValues) => void
}

export default function ResourceFilters({ values, materials, onSubmit }: ResourceFiltersProps) {
    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        onSubmit({
            q: String(data.get('q') ?? ''),
            formato: String(data.get('formato') ?? ''),
            material: String(data.get('material') ?? ''),
        })
    }

    const materialOptions = [
        { value: '', label: 'Todos los materiales' },
        ...materials.map(material => ({ value: material, label: material })),
        // A material from the URL missing from the list is still shown, so the active filter can be seen and cleared.
        ...(values.material && !materials.includes(values.material) ? [{ value: values.material, label: values.material }] : []),
    ]

    return (
        <form role="search" onSubmit={handleSubmit} className="flex flex-col gap-4 lg:flex-row lg:items-end lg:gap-5">
            <div className="flex-1">
                <TextField
                    id="library-query"
                    name="q"
                    type="search"
                    label="Buscar recurso"
                    placeholder="Tema o título del recurso"
                    defaultValue={values.q}
                    className="h-12"
                />
            </div>
            <Select id="library-format" name="formato" label="Formato" options={FORMAT_OPTIONS} defaultValue={values.formato} className="lg:w-60" />
            <Select id="library-material" name="material" label="Material relacionado" options={materialOptions} defaultValue={values.material} className="lg:w-64" />
            <Button type="submit" variant="secondary" className="h-12 lg:w-36">
                Buscar
            </Button>
        </form>
    )
}
