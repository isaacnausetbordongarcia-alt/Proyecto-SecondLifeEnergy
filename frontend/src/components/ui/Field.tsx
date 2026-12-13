import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import Icon from './Icon'

interface FieldBase {
    id: string
    label: string
    hint?: string
    error?: string
}

const controlClass = (error?: string) =>
    `w-full rounded-lg border bg-sle-surface text-base text-sle-text outline-none transition-colors placeholder:text-sle-text-secondary/70 focus:ring-2 ${
        error
            ? 'border-sle-error focus:border-sle-error focus:ring-sle-error-bg'
            : 'border-sle-border-subtle focus:border-sle-blue-strong focus:ring-sle-info-bg'
    }`

function describedBy(id: string, hint?: string, error?: string) {
    const ids = [error ? `${id}-error` : '', hint ? `${id}-hint` : ''].filter(Boolean).join(' ')
    return ids || undefined
}

function Shell({ id, label, hint, error, required, children }: FieldBase & { required?: boolean; children: ReactNode }) {
    return (
        <div className="flex min-w-0 flex-col gap-2">
            <label htmlFor={id} className="text-sm font-medium text-sle-text">
                {label}{required && <span aria-hidden="true"> *</span>}
            </label>
            {children}
            {error && <p id={`${id}-error`} className="text-xs font-medium text-sle-error">{error}</p>}
            {hint && <p id={`${id}-hint`} className="text-xs text-sle-text-secondary">{hint}</p>}
        </div>
    )
}

type TextFieldProps = FieldBase & Omit<InputHTMLAttributes<HTMLInputElement>, 'id'>

export function TextField({ id, label, hint, error, required, className = '', ...props }: TextFieldProps) {
    return (
        <Shell id={id} label={label} hint={hint} error={error} required={required}>
            <input id={id} required={required} aria-invalid={error ? true : undefined}
                aria-describedby={describedBy(id, hint, error)}
                className={`${controlClass(error)} h-12 px-4 ${className}`} {...props} />
        </Shell>
    )
}

type SelectFieldProps = FieldBase & Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'>

export function SelectField({ id, label, hint, error, required, children, className = '', ...props }: SelectFieldProps) {
    return (
        <Shell id={id} label={label} hint={hint} error={error} required={required}>
            <div className="relative">
                <select id={id} required={required} aria-invalid={error ? true : undefined}
                    aria-describedby={describedBy(id, hint, error)}
                    className={`${controlClass(error)} h-12 appearance-none pr-10 pl-4 ${className}`} {...props}>
                    {children}
                </select>
                <Icon name="chevron-down" className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-sle-text" />
            </div>
        </Shell>
    )
}

type TextAreaFieldProps = FieldBase & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'>

export function TextAreaField({ id, label, hint, error, required, className = '', ...props }: TextAreaFieldProps) {
    return (
        <Shell id={id} label={label} hint={hint} error={error} required={required}>
            <textarea id={id} required={required} aria-invalid={error ? true : undefined}
                aria-describedby={describedBy(id, hint, error)}
                className={`${controlClass(error)} min-h-36 resize-y px-4 py-3 ${className}`} {...props} />
        </Shell>
    )
}
