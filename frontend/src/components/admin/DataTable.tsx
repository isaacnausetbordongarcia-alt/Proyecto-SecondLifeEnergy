import Icon from '../ui/Icon'
import type { ColumnConfig } from './types'

interface DataTableProps<T> {
    title: string
    rows: T[]
    /** Unfiltered total, to tell "no data" apart from "no search results". */
    total: number
    columns: ColumnConfig<T>[]
    rowKey: (row: T) => string
    /** Row name for screen readers ("Editar el rol Administrador"). */
    rowLabel: (row: T) => string
    loading: boolean
    query: string
    searchPlaceholder: string
    emptyText: string
    onQueryChange: (value: string) => void
    onEdit?: (row: T) => void
    onDelete?: (row: T) => void
}

const cell = 'flex justify-between gap-4 px-4 py-1 md:table-cell md:py-3 md:align-middle'
const mobileLabel = 'text-xs text-ink-soft md:hidden'
const actionButton =
    'rounded-md border border-line px-3 py-1.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2'

export default function DataTable<T>({
    title, rows, total, columns, rowKey, rowLabel, loading, query, searchPlaceholder, emptyText, onQueryChange, onEdit, onDelete,
}: DataTableProps<T>) {
    const hasActions = Boolean(onEdit || onDelete)
    const searchId = `${title.replace(/\s+/g, '-').toLowerCase()}-search`

    return (
        <section aria-label={title} className="flex min-w-0 flex-col rounded-md border border-line bg-surface">
            <div className="flex flex-col gap-3 border-b border-line px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="font-display text-base font-semibold text-ink">
                    {title} <span className="font-sans text-sm font-normal text-ink-soft tabular-nums">({loading ? '…' : rows.length === total ? total : `${rows.length} de ${total}`})</span>
                </h2>
                <div className="relative sm:w-72">
                    <label className="sr-only" htmlFor={searchId}>{searchPlaceholder}</label>
                    <Icon name="search" size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-soft" />
                    <input
                        id={searchId}
                        type="search"
                        value={query}
                        onChange={event => onQueryChange(event.target.value)}
                        placeholder={searchPlaceholder}
                        className="h-10 w-full rounded-md border border-line bg-surface pr-3 pl-9 text-sm text-ink outline-none placeholder:text-ink-soft focus:border-action focus:ring-2 focus:ring-info-soft"
                    />
                </div>
            </div>

            {loading ? (
                <p className="px-4 py-12 text-center text-sm text-ink-soft" role="status">Cargando…</p>
            ) : rows.length === 0 ? (
                <p className="px-4 py-12 text-center text-sm text-ink-soft">
                    {total ? 'No hay registros que coincidan con la búsqueda.' : emptyText}
                </p>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="hidden border-b border-line bg-page text-xs font-semibold tracking-wide text-ink-soft uppercase md:table-header-group">
                            <tr>
                                {columns.map(column => (
                                    <th key={column.header} scope="col" className={`px-4 py-2.5 font-semibold ${column.numeric ? 'text-right' : ''}`}>
                                        {column.header}
                                    </th>
                                ))}
                                {hasActions && <th scope="col" className="px-4 py-2.5 text-right font-semibold">Acciones</th>}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                            {rows.map(row => (
                                <tr key={rowKey(row)} className="flex flex-col py-3 hover:bg-page/60 md:table-row md:py-0">
                                    {columns.map(column =>
                                        column.primary ? (
                                            <td key={column.header} className="px-4 pb-1 font-semibold break-words text-ink md:table-cell md:py-3">
                                                {column.cell(row)}
                                            </td>
                                        ) : (
                                            <td key={column.header} className={`${cell} ${column.numeric ? 'md:text-right' : ''}`}>
                                                <span className={mobileLabel}>{column.header}</span>
                                                <span className="min-w-0 text-right break-words text-ink md:text-inherit">{column.cell(row)}</span>
                                            </td>
                                        ),
                                    )}
                                    {hasActions && (
                                        <td className="px-4 pt-2 md:table-cell md:py-3 md:text-right">
                                            <div className="flex gap-2 md:justify-end">
                                                {onEdit && (
                                                    <button type="button" onClick={() => onEdit(row)} className={`${actionButton} text-action hover:border-action/40 hover:bg-info-soft focus-visible:outline-action`}>
                                                        Editar<span className="sr-only"> {rowLabel(row)}</span>
                                                    </button>
                                                )}
                                                {onDelete && (
                                                    <button type="button" onClick={() => onDelete(row)} className={`${actionButton} text-error hover:border-error/40 hover:bg-error-soft focus-visible:outline-error`}>
                                                        Eliminar<span className="sr-only"> {rowLabel(row)}</span>
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    )
}
