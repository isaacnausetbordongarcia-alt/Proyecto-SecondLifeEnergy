import type { SelectHTMLAttributes } from 'react'
import Icon from './Icon'

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
    id: string
    label: string
    options: { value: string; label: string }[]
}

/** Desplegable nativo con el estilo de los campos del design system. */
export default function Select({ id, label, options, className = '', ...props }: SelectProps) {
    return (
        <div className={`flex flex-col gap-2 ${className}`.trim()}>
            <label htmlFor={id} className="text-sm text-ink">{label}</label>
            <div className="relative">
                <select
                    id={id}
                    className="h-12 w-full appearance-none rounded-lg border border-line bg-surface pr-10 pl-3 text-base text-ink outline-none focus:border-action focus:ring-2 focus:ring-info-soft"
                    {...props}
                >
                    {options.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                </select>
                <Icon name="chevron" size={16} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-ink" />
            </div>
        </div>
    )
}
