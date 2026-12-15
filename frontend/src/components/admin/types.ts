import type { ReactNode } from 'react'

export type FormValues = Record<string, string | boolean>

export interface FieldOption {
    value: string
    label: string
}

export interface FieldConfig {
    name: string
    label: string
    type?: 'text' | 'email' | 'url' | 'number' | 'textarea' | 'select' | 'checkbox'
    required?: boolean
    hint?: string
    placeholder?: string
    options?: FieldOption[]
    min?: number
    maxLength?: number
    /** Only selectable on create (e.g. relation keys); locked when editing. */
    createOnly?: boolean
}

/** The first column with `primary` is the card title on mobile. */
export interface ColumnConfig<T> {
    header: string
    cell: (row: T) => ReactNode
    primary?: boolean
    numeric?: boolean
}
