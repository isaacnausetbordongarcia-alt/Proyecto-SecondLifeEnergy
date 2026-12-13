import type { ButtonHTMLAttributes } from 'react'

export default function OutlineButton({ className = '', children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button
            type="button"
            className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-sle-blue-strong bg-sle-surface px-4 py-3 text-sm font-medium text-sle-blue-strong transition-colors hover:bg-sle-info-bg disabled:opacity-60 ${className}`}
            {...props}
        >
            {children}
        </button>
    )
}
