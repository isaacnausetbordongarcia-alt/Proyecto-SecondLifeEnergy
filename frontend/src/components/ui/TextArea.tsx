import type { TextareaHTMLAttributes } from 'react'

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    id: string
    label: string
    hint?: string
    /** Mensaje de error: pinta el campo en rojo y lo anuncia al lector de pantalla. */
    error?: string
}

/** Área de texto de varias líneas, con el mismo estilo que <TextField>. */
export default function TextArea({ id, label, hint, error, required, className = '', ...props }: TextAreaProps) {
    const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined

    return (
        <div className="flex flex-col gap-2">
            <label htmlFor={id} className="text-sm font-semibold text-ink">
                {label}
                {required && <span aria-hidden="true"> *</span>}
            </label>
            <textarea
                id={id}
                required={required}
                aria-invalid={error ? true : undefined}
                aria-describedby={describedBy}
                className={
                    'min-h-36 w-full resize-y rounded-lg border bg-surface px-4 py-3 text-base text-ink outline-none ' +
                    'placeholder:text-ink-soft focus:ring-2 ' +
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
