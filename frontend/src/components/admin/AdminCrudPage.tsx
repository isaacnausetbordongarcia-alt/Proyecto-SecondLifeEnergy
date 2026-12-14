import { useEffect, useRef, useState, type ReactNode } from 'react'
import { usePermissions } from '../../hooks/usePermissions'
import { errorMessage } from '../../utils/apiError'
import { normalize } from '../../utils/text'
import Button from '../ui/Button'
import Icon from '../ui/Icon'
import Notice from '../ui/Notice'
import AdminPageHeader from './AdminPageHeader'
import ConfirmDeleteModal from './ConfirmDeleteModal'
import DataTable from './DataTable'
import RecordFormModal from './RecordFormModal'
import type { ColumnConfig, FieldConfig, FormValues } from './types'

export interface AdminCrudPageProps<T> {
    section: string
    /**
     * API resource name ("role", "tag"…); actions are shown according to `<resource>:create|update|delete`.
     */
    resource: string
    title: string
    description: string
    /** Singular noun with its Spanish article, used to build messages ("el rol", "la etiqueta"). */
    noun: { article: 'el' | 'la'; name: string }
    /** Must be a stable function (defined outside the component). */
    load: () => Promise<T[]>
    columns: ColumnConfig<T>[]
    rowKey: (row: T) => string
    rowName: (row: T) => string
    searchText: (row: T) => string
    searchPlaceholder: string
    emptyText: string
    fields?: FieldConfig[]
    emptyValues?: FormValues
    toValues?: (row: T) => FormValues
    validate?: (values: FormValues) => string | null
    /** Omit create, update or remove to hide that action (the API does not support it). */
    create?: (values: FormValues) => Promise<unknown>
    update?: (row: T, values: FormValues) => Promise<unknown>
    remove?: (row: T) => Promise<unknown>
    deleteWarning?: string
    info?: ReactNode
}

type FormState<T> = { mode: 'create' } | { mode: 'edit'; row: T } | null

/**
 * Generic admin page for an API resource: list, search, create, edit and delete. Each page only describes its
 * columns, fields and service calls.
 */
export default function AdminCrudPage<T>({
    section, resource, title, description, noun, load, columns, rowKey, rowName, searchText, searchPlaceholder, emptyText,
    fields = [], emptyValues = {}, toValues, validate, deleteWarning, info, ...actions
}: AdminCrudPageProps<T>) {
    // Offer only the actions the API supports (props) and the user's role allows (permissions).
    const { can } = usePermissions()
    const create = can(`${resource}:create`) ? actions.create : undefined
    const update = can(`${resource}:update`) ? actions.update : undefined
    const remove = can(`${resource}:delete`) ? actions.remove : undefined
    const [items, setItems] = useState<T[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [query, setQuery] = useState('')
    const [form, setForm] = useState<FormState<T>>(null)
    const [toDelete, setToDelete] = useState<T | null>(null)
    const successRef = useRef<HTMLParagraphElement>(null)

    const named = (row: T) => `${noun.name} «${rowName(row)}»`
    const label = (row: T) => `${noun.article} ${named(row)}`
    const ofLabel = (row: T) => `${noun.article === 'el' ? 'del' : 'de la'} ${named(row)}`

    useEffect(() => {
        let active = true
        load()
            .then(result => {
                if (active) setItems(result)
            })
            .catch(cause => {
                if (active) setError(errorMessage(cause, `No se ha podido cargar la lista.`))
            })
            .finally(() => {
                if (active) setLoading(false)
            })
        return () => {
            active = false
        }
    }, [load])

    async function reload() {
        setLoading(true)
        setError('')
        try {
            setItems(await load())
        } catch (cause) {
            setError(errorMessage(cause, 'No se ha podido cargar la lista.'))
        } finally {
            setLoading(false)
        }
    }

    async function save(values: FormValues) {
        if (form?.mode === 'edit') {
            await update?.(form.row, values)
            setSuccess(`Se han guardado los cambios ${ofLabel(form.row)}.`)
        } else {
            await create?.(values)
            setSuccess(`Se ha creado ${noun.article === 'el' ? 'el nuevo' : 'la nueva'} ${noun.name}.`)
        }
        setForm(null)
        await reload()
    }

    async function confirmDelete(row: T) {
        await remove?.(row)
        setToDelete(null)
        setSuccess(`Se ha eliminado ${label(row)}.`)
        await reload()
        // The focused button no longer exists: move focus to the message so keyboard users keep their place.
        successRef.current?.focus()
    }

    const search = normalize(query.trim())
    const visible = search ? items.filter(row => normalize(searchText(row)).includes(search)) : items

    return (
        <div className="flex flex-col gap-6 lg:gap-8">
            <AdminPageHeader
                section={section}
                title={title}
                description={description}
                loading={loading}
                onRefresh={() => void reload()}
                action={create && (
                    <Button onClick={() => { setSuccess(''); setForm({ mode: 'create' }) }} className="h-10 rounded-md font-semibold">
                        <Icon name="plus" size={16} />
                        {noun.article === 'el' ? 'Nuevo' : 'Nueva'} {noun.name}
                    </Button>
                )}
            />

            {info}
            {error && <Notice tone="error" title="No se ha podido completar la operación">{error}</Notice>}
            {success && (
                <p ref={successRef} tabIndex={-1} role="status" className="rounded-md border outline-none border-line border-l-4 border-l-brand-green-strong bg-surface px-4 py-3 text-sm text-ink">
                    {success}
                </p>
            )}

            <DataTable
                title={title}
                rows={visible}
                total={items.length}
                columns={columns}
                rowKey={rowKey}
                rowLabel={label}
                loading={loading}
                query={query}
                searchPlaceholder={searchPlaceholder}
                emptyText={emptyText}
                onQueryChange={setQuery}
                onEdit={update && toValues ? row => { setSuccess(''); setForm({ mode: 'edit', row }) } : undefined}
                onDelete={remove ? row => { setSuccess(''); setToDelete(row) } : undefined}
            />

            {form && (
                <RecordFormModal
                    // `key` resets the form when switching records
                    key={form.mode === 'edit' ? rowKey(form.row) : 'new'}
                    title={form.mode === 'edit' ? `Editar ${noun.name}` : `${noun.article === 'el' ? 'Nuevo' : 'Nueva'} ${noun.name}`}
                    description={form.mode === 'edit' ? rowName(form.row) : undefined}
                    fields={fields}
                    initialValues={form.mode === 'edit' && toValues ? toValues(form.row) : emptyValues}
                    editing={form.mode === 'edit'}
                    submitLabel={form.mode === 'edit' ? 'Guardar cambios' : `Crear ${noun.name}`}
                    validate={validate}
                    onSubmit={save}
                    onClose={() => setForm(null)}
                />
            )}

            {toDelete && (
                <ConfirmDeleteModal
                    target={label(toDelete)}
                    warning={deleteWarning}
                    onConfirm={() => confirmDelete(toDelete)}
                    onClose={() => setToDelete(null)}
                />
            )}
        </div>
    )
}
