import Icon from '../../../components/ui/Icon'
import type { Invitation } from '../types/invitation'
import { formatDate, getStatus, STATES, STATUS, type InvitationState, type StatusFilter } from '../utils/invitationStatus'

interface InvitationListProps {
    invitations: Invitation[]
    total: number
    counts: Record<InvitationState, number>
    loading: boolean
    query: string
    filter: StatusFilter
    roleName: (roleId: number) => string
    onQueryChange: (value: string) => void
    onFilterChange: (value: StatusFilter) => void
    /** Omit to hide the actions column (the role cannot revoke). */
    onRevoke?: (invitation: Invitation) => void
}

const cell = 'flex justify-between gap-4 px-4 py-1 md:table-cell md:py-3 md:align-middle'
const label = 'text-xs text-ink-soft md:hidden'

export default function InvitationList({
    invitations, total, counts, loading, query, filter, roleName, onQueryChange, onFilterChange, onRevoke,
}: InvitationListProps) {
    const filters: { value: StatusFilter; label: string; count: number }[] = [
        { value: 'all', label: 'Todas', count: total },
        ...STATES.map(state => ({ value: state, label: STATUS[state].plural, count: counts[state] })),
    ]

    return (
        <section aria-labelledby="invitation-list-title" className="flex min-w-0 flex-col rounded-md border border-line bg-surface">
            <div className="flex flex-col gap-3 border-b border-line px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                <h2 id="invitation-list-title" className="font-display text-base font-semibold text-ink">
                    Registro de invitaciones
                </h2>
                <div className="relative sm:w-64">
                    <label className="sr-only" htmlFor="invitation-search">Buscar por correo electrónico</label>
                    <Icon name="search" size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-soft" />
                    <input
                        id="invitation-search"
                        type="search"
                        value={query}
                        onChange={event => onQueryChange(event.target.value)}
                        placeholder="Buscar por correo"
                        className="h-10 w-full rounded-md border border-line bg-surface pr-3 pl-9 text-sm text-ink outline-none placeholder:text-ink-soft focus:border-action focus:ring-2 focus:ring-info-soft"
                    />
                </div>
            </div>

            <div role="group" aria-label="Filtrar por estado" className="flex overflow-x-auto border-b border-line px-2">
                {filters.map(item => {
                    const active = filter === item.value
                    return (
                        <button
                            key={item.value}
                            type="button"
                            onClick={() => onFilterChange(item.value)}
                            aria-pressed={active}
                            className={`-mb-px shrink-0 border-b-2 px-3 py-2.5 text-sm transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-action ${active ? 'border-action font-semibold text-action' : 'border-transparent text-ink-soft hover:text-ink'}`}
                        >
                            {item.label} <span className="tabular-nums">({item.count})</span>
                        </button>
                    )
                })}
            </div>

            {loading ? (
                <p className="px-4 py-12 text-center text-sm text-ink-soft" role="status">Cargando invitaciones…</p>
            ) : invitations.length === 0 ? (
                <p className="px-4 py-12 text-center text-sm text-ink-soft">
                    {total ? 'No hay invitaciones que coincidan con la búsqueda o el filtro.' : 'No se ha emitido ninguna invitación.'}
                </p>
            ) : (
                <table className="w-full text-left text-sm">
                    <thead className="hidden border-b border-line bg-page text-xs font-semibold tracking-wide text-ink-soft uppercase md:table-header-group">
                        <tr>
                            <th scope="col" className="px-4 py-2.5 font-semibold">Correo electrónico</th>
                            <th scope="col" className="px-4 py-2.5 font-semibold">Rol</th>
                            <th scope="col" className="px-4 py-2.5 font-semibold">Fecha</th>
                            <th scope="col" className="px-4 py-2.5 font-semibold">Estado</th>
                            {onRevoke && <th scope="col" className="px-4 py-2.5 text-right font-semibold">Acciones</th>}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                        {invitations.map(invitation => {
                            const status = getStatus(invitation)
                            const date = status === 'used' && invitation.usedAt ? invitation.usedAt : invitation.expiresAt
                            return (
                                <tr key={invitation.id} className="flex flex-col py-3 hover:bg-page/60 md:table-row md:py-0">
                                    <td className="px-4 pb-1 font-semibold break-all text-ink md:table-cell md:py-3 md:break-normal">
                                        {invitation.email}
                                    </td>
                                    <td className={cell}>
                                        <span className={label}>Rol</span>
                                        <span className="text-ink">{roleName(invitation.roleId)}</span>
                                    </td>
                                    <td className={cell}>
                                        <span className={label}>Fecha</span>
                                        <span className="text-ink tabular-nums">
                                            {status === 'used' ? 'Aceptada el' : status === 'expired' ? 'Caducó el' : 'Caduca el'} {formatDate(date)}
                                        </span>
                                    </td>
                                    <td className={cell}>
                                        <span className={label}>Estado</span>
                                        <span className="flex items-center gap-2 text-ink">
                                            <span className={`size-2 rounded-full ${STATUS[status].dot}`} aria-hidden="true" />
                                            {STATUS[status].label}
                                        </span>
                                    </td>
                                    {onRevoke && (
                                        <td className={`px-4 pt-2 md:table-cell md:py-3 md:text-right ${status === 'pending' ? '' : 'hidden'}`}>
                                            {status === 'pending' ? (
                                                <button
                                                    type="button"
                                                    onClick={() => onRevoke(invitation)}
                                                    className="rounded-md border border-line px-3 py-1.5 text-xs font-semibold text-error hover:border-error/40 hover:bg-error-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-error"
                                                >
                                                    Revocar<span className="sr-only"> la invitación de {invitation.email}</span>
                                                </button>
                                            ) : (
                                                <span className="hidden text-ink-soft md:inline" aria-label="Sin acciones">—</span>
                                            )}
                                        </td>
                                    )}
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            )}
        </section>
    )
}
