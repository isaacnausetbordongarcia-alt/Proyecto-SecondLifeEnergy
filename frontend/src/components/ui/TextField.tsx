import type { InputHTMLAttributes } from 'react'

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
    id: string
    label: string
    hint?: string
}

/** Campo de texto con etiqueta y ayuda opcional (Figma: "Campo de formulario"). */
export default function TextField({ id, label, hint, className = '', ...props }: TextFieldProps) {
    const hintId = hint ? `${id}-hint` : undefined

    return (
        <div className="flex flex-col gap-2">
            <label htmlFor={id} className="text-sm font-semibold text-ink">
                {label}
            </label>
            <input
                id={id}
                aria-describedby={hintId}
                className={
                    'h-11 w-full rounded-lg border border-line bg-surface px-4 text-base text-ink outline-none ' +
                    'placeholder:text-ink-soft focus:border-action focus:ring-2 focus:ring-info-soft disabled:opacity-60 ' +
                    className
                }
                {...props}
            />
            {hint && (
                <p id={hintId} className="text-xs text-ink-soft">
                    {hint}
                </p>
            )}
        </div>
    )
}
