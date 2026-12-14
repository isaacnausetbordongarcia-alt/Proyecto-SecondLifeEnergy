import { useState, type FormEvent } from 'react'
import Button from '../ui/Button'
import Icon from '../ui/Icon'
import Modal from '../ui/Modal'
import Notice from '../ui/Notice'
import Select from '../ui/Select'
import TextArea from '../ui/TextArea'
import TextField from '../ui/TextField'
import { errorMessage } from '../../utils/apiError'
import type { FieldConfig, FormValues } from './types'

interface RecordFormModalProps {
    title: string
    description?: string
    fields: FieldConfig[]
    initialValues: FormValues
    /** True when editing an existing record (locks `createOnly` fields). */
    editing: boolean
    submitLabel: string
    /** Checks the browser cannot do on its own. Returns an error message or null. */
    validate?: (values: FormValues) => string | null
    onSubmit: (values: FormValues) => Promise<void>
    onClose: () => void
}

export default function RecordFormModal({
    title, description, fields, initialValues, editing, submitLabel, validate, onSubmit, onClose,
}: RecordFormModalProps) {
    const [values, setValues] = useState<FormValues>(initialValues)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')

    const setValue = (name: string, value: string | boolean) => setValues(current => ({ ...current, [name]: value }))

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (saving) return
        const problem = validate?.(values)
        if (problem) {
            setError(problem)
            return
        }
        setError('')
        setSaving(true)
        try {
            await onSubmit(values)
        } catch (cause) {
            setError(errorMessage(cause, 'No se han podido guardar los cambios.'))
            setSaving(false)
        }
    }

    return (
        <Modal labelledBy="record-form-title" onClose={onClose}>
            <form onSubmit={event => void handleSubmit(event)} aria-busy={saving} className="flex flex-col">
                <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 lg:px-6">
                    <div className="flex flex-col gap-1">
                        <h2 id="record-form-title" tabIndex={-1} data-autofocus className="font-display text-xl font-semibold text-ink outline-none">
                            {title}
                        </h2>
                        {description && <p className="text-sm text-ink-soft">{description}</p>}
                    </div>
                    <button type="button" onClick={onClose} aria-label="Cerrar" className="rounded-md p-1 text-ink-soft hover:bg-page hover:text-ink focus-visible:outline-2 focus-visible:outline-action">
                        <Icon name="close" size={20} />
                    </button>
                </div>

                <div className="flex flex-col gap-4 px-5 py-5 lg:px-6">
                    {error && <Notice tone="error" title="No se ha podido guardar">{error}</Notice>}
                    {fields.map(field => {
                        const id = `field-${field.name}`
                        const disabled = saving || (editing && field.createOnly)
                        const hint = editing && field.createOnly ? 'No se puede modificar una vez creado.' : field.hint
                        const value = values[field.name]

                        if (field.type === 'checkbox') {
                            return (
                                <label key={field.name} htmlFor={id} className="flex items-center gap-3 text-sm text-ink">
                                    <input id={id} type="checkbox" checked={value === true} disabled={disabled}
                                        onChange={event => setValue(field.name, event.target.checked)}
                                        className="size-4 accent-action" />
                                    {field.label}
                                </label>
                            )
                        }
                        if (field.type === 'select') {
                            return (
                                <div key={field.name} className="flex flex-col gap-1">
                                    <Select id={id} label={field.required ? `${field.label} *` : field.label} required={field.required} disabled={disabled}
                                        value={String(value ?? '')} onChange={event => setValue(field.name, event.target.value)}
                                        options={[{ value: '', label: 'Seleccione una opción' }, ...(field.options ?? [])]} />
                                    {hint && <p className="text-xs text-ink-soft">{hint}</p>}
                                </div>
                            )
                        }
                        if (field.type === 'textarea') {
                            return (
                                <TextArea key={field.name} id={id} label={field.label} required={field.required} disabled={disabled}
                                    hint={hint} maxLength={field.maxLength} placeholder={field.placeholder} rows={4}
                                    value={String(value ?? '')} onChange={event => setValue(field.name, event.target.value)} />
                            )
                        }
                        return (
                            <TextField key={field.name} id={id} label={field.label} required={field.required} disabled={disabled}
                                type={field.type ?? 'text'} hint={hint} min={field.min} maxLength={field.maxLength} placeholder={field.placeholder}
                                value={String(value ?? '')} onChange={event => setValue(field.name, event.target.value)} />
                        )
                    })}
                    <p className="text-xs text-ink-soft">Los campos marcados con * son obligatorios.</p>
                </div>

                <div className="flex flex-col-reverse gap-2 border-t border-line px-5 py-4 sm:flex-row sm:justify-end lg:px-6">
                    <Button variant="secondary" onClick={onClose} disabled={saving}>Cancelar</Button>
                    <Button type="submit" disabled={saving} className="font-semibold">
                        {saving ? 'Guardando…' : submitLabel}
                    </Button>
                </div>
            </form>
        </Modal>
    )
}
