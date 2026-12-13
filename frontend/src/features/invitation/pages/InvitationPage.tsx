import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import Button from '../../../components/ui/Button'
import Icon from '../../../components/ui/Icon'
import Notice from '../../../components/ui/Notice'
import { roleService } from '../../user-role/services/user-role-services'
import type { Role } from '../../user-role/types/user-role'
import CreatedTokenNotice from '../components/CreatedTokenNotice'
import InvitationForm from '../components/InvitationForm'
import InvitationList from '../components/InvitationList'
import InvitationStats from '../components/InvitationStats'
import { invitationService } from '../services/invitation'
import type { Invitation } from '../types/invitation'
import { errorMessage, getStatus, type StatusFilter } from '../utils/invitationStatus'

type LoadResult = { ok: true; invitations: Invitation[]; roles: Role[] } | { ok: false; error: string }

/** Pide invitaciones y roles a la API. No toca el estado de React: solo devuelve el resultado. */
async function loadInvitationData(): Promise<LoadResult> {
    try {
        const [invitations, roles] = await Promise.all([invitationService.getAll(), roleService.getAll()])
        return { ok: true, invitations, roles }
    } catch (cause) {
        return { ok: false, error: errorMessage(cause, 'No se han podido cargar las invitaciones.') }
    }
}

/** Administración de invitaciones: resumen, lista con filtros y formulario para invitar. */
export default function InvitationPage() {
    const [invitations, setInvitations] = useState<Invitation[]>([])
    const [roles, setRoles] = useState<Role[]>([])
    const [email, setEmail] = useState('')
    const [roleId, setRoleId] = useState('')
    const [query, setQuery] = useState('')
    const [filter, setFilter] = useState<StatusFilter>('all')
    const [newToken, setNewToken] = useState('')
    const [copied, setCopied] = useState(false)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [notice, setNotice] = useState('')

    /** Guarda en el estado el resultado de `loadInvitationData`. */
    function applyResult(result: LoadResult) {
        if (result.ok) {
            setInvitations(result.invitations)
            setRoles(result.roles)
            setRoleId(current => current || String(result.roles[0]?.id ?? ''))
        } else {
            setError(result.error)
        }
        setLoading(false)
    }

    // Carga inicial: `loading` ya empieza en true, así que el efecto solo espera la respuesta
    // de la API y la guarda (si la página sigue abierta).
    useEffect(() => {
        let active = true
        loadInvitationData().then(result => {
            if (active) applyResult(result)
        })
        return () => {
            active = false
        }
    }, [])

    // Botón "Actualizar": al ser un evento, aquí sí se reinicia el estado antes de pedir los datos.
    function refresh() {
        setError('')
        setLoading(true)
        void loadInvitationData().then(applyResult)
    }

    const roleNames = useMemo(() => new Map(roles.map(role => [role.id, role.name])), [roles])
    const counts = useMemo(() => invitations.reduce((result, invitation) => {
        result[getStatus(invitation)] += 1
        return result
    }, { pending: 0, used: 0, expired: 0 }), [invitations])
    const filteredInvitations = useMemo(() => invitations.filter(invitation => {
        const matchesQuery = invitation.email.toLowerCase().includes(query.trim().toLowerCase())
        return matchesQuery && (filter === 'all' || getStatus(invitation) === filter)
    }), [invitations, query, filter])

    async function createInvitation(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setError('')
        setNotice('')
        setNewToken('')
        setSaving(true)
        try {
            const invitation = await invitationService.create({ email: email.trim(), roleId: Number(roleId) })
            setInvitations(current => [invitation, ...current])
            setNewToken(invitation.token ?? '')
            setCopied(false)
            setEmail('')
            setNotice(`Invitación creada para ${invitation.email}.`)
        } catch (cause) {
            setError(errorMessage(cause, 'No se ha podido crear la invitación.'))
        } finally {
            setSaving(false)
        }
    }

    async function revokeInvitation(invitation: Invitation) {
        if (!window.confirm(`¿Revocar la invitación de ${invitation.email}? Ya no podrá usarla para crear su cuenta.`)) return
        setError('')
        setNewToken('')
        try {
            await invitationService.remove(invitation.id)
            setInvitations(current => current.filter(item => item.id !== invitation.id))
            setNotice(`Se ha revocado la invitación de ${invitation.email}.`)
        } catch (cause) {
            setError(errorMessage(cause, 'No se ha podido revocar la invitación.'))
        }
    }

    async function copyToken() {
        try {
            await navigator.clipboard.writeText(newToken)
            setCopied(true)
            window.setTimeout(() => setCopied(false), 1800)
        } catch {
            setError('No se ha podido acceder al portapapeles. Permita el acceso e inténtelo de nuevo.')
        }
    }

    return (
        <div className="flex flex-col gap-6 lg:gap-8">
            <header className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex flex-col gap-2">
                    <p className="text-xs font-semibold tracking-[0.12em] text-ink-soft uppercase">Administración · Gestión de accesos</p>
                    <h1 className="font-display text-3xl font-semibold text-ink lg:text-4xl">Invitaciones</h1>
                    <p className="max-w-2xl text-sm leading-6 text-ink-soft">
                        Registro de las invitaciones emitidas para acceder a la plataforma, con el rol asignado y su estado.
                    </p>
                </div>
                <Button variant="secondary" onClick={refresh} disabled={loading} className="h-10 shrink-0 rounded-md">
                    <Icon name="refresh" size={16} className={loading ? 'motion-safe:animate-spin' : ''} />
                    Actualizar
                </Button>
            </header>

            <InvitationStats counts={counts} />

            {error && <Notice tone="error" title="No se ha podido completar la operación">{error}</Notice>}
            {newToken ? (
                <CreatedTokenNotice message={notice || 'Invitación creada.'} copied={copied} onCopy={() => void copyToken()} />
            ) : (
                notice && (
                    <p role="status" className="rounded-md border border-line border-l-4 border-l-brand-green-strong bg-surface px-4 py-3 text-sm text-ink">
                        {notice}
                    </p>
                )
            )}

            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-8">
                <InvitationList
                    invitations={filteredInvitations}
                    total={invitations.length}
                    counts={counts}
                    loading={loading}
                    query={query}
                    filter={filter}
                    roleName={id => roleNames.get(id) ?? `Rol ${id}`}
                    onQueryChange={setQuery}
                    onFilterChange={setFilter}
                    onRevoke={invitation => void revokeInvitation(invitation)}
                />
                <div className="order-first lg:order-0">
                    <InvitationForm
                        email={email}
                        roleId={roleId}
                        roles={roles}
                        saving={saving}
                        onEmailChange={setEmail}
                        onRoleChange={setRoleId}
                        onSubmit={event => void createInvitation(event)}
                    />
                </div>
            </div>
        </div>
    )
}
