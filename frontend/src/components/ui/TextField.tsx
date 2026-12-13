import type { InputHTMLAttributes } from 'react'

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
    id: string
    label: string
    hint?: string
    /** Mensaje de error: pinta el campo en rojo y lo anuncia al lector de pantalla. */
    error?: string
}

/** Campo de texto con etiqueta, ayuda y error opcionales (Figma: "Campo de formulario"). */
export default function TextField({ id, label, hint, error, required, className = '', ...props }: TextFieldProps) {
    const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined

    return (
        <div className="flex flex-col gap-2">
            <label htmlFor={id} className="text-sm font-semibold text-ink">
                {label}
                {required && <span aria-hidden="true"> *</span>}
            </label>
            <input
                id={id}
                required={required}
                aria-invalid={error ? true : undefined}
                aria-describedby={describedBy}
                className={
                    'h-11 w-full rounded-lg border bg-surface px-4 text-base text-ink outline-none ' +
                    'placeholder:text-ink-soft focus:ring-2 disabled:opacity-60 ' +
                    (error ? 'border-error focus:border-error focus:ring-error-soft ' : 'border-line focus:border-action focus:ring-info-soft ') +
                    className
                }
                {...props}
            />
            {error && (
                <p id={`${id}-error`} className="text-xs font-medium text-error">
                    {error}
                </p>
            )}
            {hint && (
                <p id={`${id}-hint`} className="text-xs text-ink-soft">
                    {hint}
                </p>
            )}
        </div>
    )
}
