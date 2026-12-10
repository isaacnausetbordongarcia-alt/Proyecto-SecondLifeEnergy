import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { invitationService } from '../services/invitation'
import type { Invitation } from '../types/invitation'
import { roleService } from '../../user-role/services/user-role-services'
import type { Role } from '../../user-role/types/user-role'

type StatusFilter = 'all' | 'pending' | 'used' | 'expired'

function getStatus(invitation: Invitation): Exclude<StatusFilter, 'all'> {
    if (invitation.usedAt) return 'used'
    return new Date(invitation.expiresAt).getTime() <= Date.now() ? 'expired' : 'pending'
}

function formatDate(value: string) {
    return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value))
}

const statusLabels = { pending: 'Pending', used: 'Accepted', expired: 'Expired' }
const statusStyles = {
    pending: 'bg-sle-success-bg text-sle-green-strong',
    used: 'bg-sle-info-bg text-sle-blue-strong',
    expired: 'bg-sle-warning-bg text-sle-navy',
}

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

    async function loadData() {
        setError('')
        try {
            const [invitationData, roleData] = await Promise.all([
                invitationService.getAll(),
                roleService.getAll(),
            ])
            setInvitations(invitationData)
            setRoles(roleData)
            setRoleId(current => current || String(roleData[0]?.id ?? ''))
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : 'Could not load invitations.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => { void loadData() }, [])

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
            setNotice('Invitation created.')
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : 'Could not create the invitation.')
        } finally {
            setSaving(false)
        }
    }

    async function revokeInvitation(invitation: Invitation) {
        if (!window.confirm(`Revoke the invitation for ${invitation.email}?`)) return
        setError('')
        try {
            await invitationService.remove(invitation.id)
            setInvitations(current => current.filter(item => item.id !== invitation.id))
            setNotice(`Invitation for ${invitation.email} revoked.`)
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : 'Could not revoke the invitation.')
        }
    }

    async function copyToken() {
        try {
            await navigator.clipboard.writeText(newToken)
            setCopied(true)
            window.setTimeout(() => setCopied(false), 1800)
        } catch {
            setError('Clipboard access is unavailable. Allow clipboard access and try again.')
        }
    }

    const inputClass = 'w-full rounded border border-sle-blue/50 bg-white px-3 py-2.5 text-sm text-sle-navy outline-none focus:border-sle-blue-strong focus:ring-2 focus:ring-sle-blue/20 disabled:bg-sle-base'

    return (
        <main className="mx-auto min-h-screen max-w-6xl bg-sle-base px-4 pb-12 pt-8 font-sans text-sle-navy sm:px-6">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-sle-navy/15 pb-6">
                <div>
                    <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-sle-green-strong">People access</p>
                    <h1 className="font-display text-3xl font-semibold text-sle-navy">Invitations</h1>
                    <p className="mt-2 max-w-xl text-sm text-sle-navy/70">Invite teammates, assign their starting role, and keep track of outstanding access.</p>
                </div>
                <button type="button" onClick={() => void loadData()} disabled={loading} className="rounded border border-sle-blue bg-white px-3 py-2 text-sm font-semibold text-sle-blue-strong hover:bg-sle-info-bg disabled:opacity-60">
                    Refresh
                </button>
            </div>

            <section aria-label="Invitation summary" className="mb-8 grid grid-cols-3 border-y border-sle-navy/15 py-4">
                {([
                    ['pending', 'Pending'], ['used', 'Accepted'], ['expired', 'Expired'],
                ] as const).map(([key, label]) => (
                    <div key={key} className="border-r border-sle-navy/15 px-3 first:pl-0 last:border-0 sm:px-6">
                        <p className="text-xs font-medium uppercase tracking-wide text-sle-navy/60">{label}</p>
                        <p className="mt-1 text-2xl font-semibold tabular-nums">{counts[key]}</p>
                    </div>
                ))}
            </section>

            <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_19rem]">
                <section aria-labelledby="invitation-list-title" className="min-w-0">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <h2 id="invitation-list-title" className="font-display text-lg font-semibold">All invitations</h2>
                        <label className="sr-only" htmlFor="invitation-search">Search by email</label>
                        <input id="invitation-search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search email" className="w-full max-w-xs rounded border border-sle-blue/50 bg-white px-3 py-2 text-sm outline-none focus:border-sle-blue-strong focus:ring-2 focus:ring-sle-blue/20" />
                    </div>

                    <div className="mb-3 flex gap-1 border-b border-sle-navy/15" aria-label="Filter invitations">
                        {(['all', 'pending', 'used', 'expired'] as const).map(status => (
                            <button key={status} type="button" onClick={() => setFilter(status)} aria-pressed={filter === status} className={`border-b-2 px-3 py-2 text-sm capitalize ${filter === status ? 'border-sle-blue-strong font-semibold text-sle-blue-strong' : 'border-transparent text-sle-navy/70 hover:text-sle-navy'}`}>
                                {status === 'all' ? 'All' : statusLabels[status]}
                            </button>
                        ))}
                    </div>

                    {error && <p role="alert" className="mb-4 border-l-4 border-red-600 bg-sle-error-bg px-4 py-3 text-sm text-red-800">{error}</p>}
                    {notice && !newToken && <p role="status" className="mb-4 border-l-4 border-sle-green-strong bg-sle-success-bg px-4 py-3 text-sm text-sle-green-strong">{notice}</p>}
                    {newToken && <div className="mb-4 border border-sle-green/60 bg-white p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <p className="text-sm font-semibold">{notice || 'Invitation created.'}</p>
                                <p className="mt-1 text-xs text-sle-navy/70">Copy the token to deliver it securely. It won’t be displayed.</p>
                            </div>
                            <button type="button" onClick={() => void copyToken()} className="rounded border border-sle-blue px-3 py-1.5 text-sm font-semibold text-sle-blue-strong hover:bg-sle-info-bg">{copied ? 'Copied' : 'Copy token'}</button>
                        </div>
                    </div>}

                    <div className="overflow-x-auto border-y border-sle-navy/15">
                        <table className="w-full min-w-[38rem] text-left text-sm">
                            <thead className="bg-sle-info-bg text-xs uppercase tracking-wide text-sle-navy/70">
                                <tr><th className="px-3 py-3 font-semibold">Email</th><th className="px-3 py-3 font-semibold">Role</th><th className="px-3 py-3 font-semibold">Expires</th><th className="px-3 py-3 font-semibold">Status</th><th className="px-3 py-3"><span className="sr-only">Actions</span></th></tr>
                            </thead>
                            <tbody className="divide-y divide-sle-navy/10">
                                {loading ? <tr><td colSpan={5} className="px-3 py-10 text-center text-sle-navy/60">Loading invitations…</td></tr>
                                    : filteredInvitations.length === 0 ? <tr><td colSpan={5} className="px-3 py-10 text-center text-sle-navy/60">{invitations.length ? 'No invitations match this filter.' : 'No invitations yet. Create one to get started.'}</td></tr>
                                        : filteredInvitations.map(invitation => {
                                            const status = getStatus(invitation)
                                            return <tr key={invitation.id} className="hover:bg-sle-info-bg/50">
                                                <td className="px-3 py-4 font-medium">{invitation.email}</td>
                                                <td className="px-3 py-4 text-sle-navy/70">{roleNames.get(invitation.roleId) ?? `Role ${invitation.roleId}`}</td>
                                                <td className="px-3 py-4 text-sle-navy/70">{formatDate(invitation.expiresAt)}</td>
                                                <td className="px-3 py-4"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[status]}`}>{statusLabels[status]}</span></td>
                                                <td className="px-3 py-4 text-right">{status === 'pending' && <button type="button" onClick={() => void revokeInvitation(invitation)} className="text-sm font-semibold text-red-700 underline decoration-transparent underline-offset-2 hover:decoration-current">Revoke</button>}</td>
                                            </tr>
                                        })}
                            </tbody>
                        </table>
                    </div>
                </section>

                <aside className="border-t-2 border-sle-blue-strong pt-4 lg:border-t-0 lg:border-l lg:border-sle-navy/15 lg:pl-6">
                    <h2 className="font-display text-lg font-semibold">Invite someone</h2>
                    <p className="mb-5 mt-1 text-sm text-sle-navy/70">Create an invitation and choose the role they’ll receive.</p>
                    <form onSubmit={createInvitation} className="space-y-4" aria-busy={saving}>
                        <div>
                            <label htmlFor="invite-email" className="mb-1.5 block text-sm font-medium">Email address</label>
                            <input id="invite-email" name="email" type="email" autoComplete="email" required maxLength={150} value={email} onChange={event => setEmail(event.target.value)} disabled={saving} placeholder="name@example.com" className={inputClass} />
                        </div>
                        <div>
                            <label htmlFor="invite-role" className="mb-1.5 block text-sm font-medium">Starting role</label>
                            <select id="invite-role" value={roleId} onChange={event => setRoleId(event.target.value)} required disabled={saving || roles.length === 0} className={inputClass}>
                                {roles.length === 0 && <option value="">No roles available</option>}
                                {roles.map(role => <option key={role.id} value={role.id}>{role.name}</option>)}
                            </select>
                        </div>
                        <p className="text-xs leading-5 text-sle-navy/60">Invitations expire after 7 days. The token can be copied after creation and is never displayed.</p>
                        <button type="submit" disabled={saving || !roles.length} className="w-full rounded bg-sle-blue-strong px-4 py-2.5 text-sm font-semibold text-white hover:bg-sle-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sle-blue disabled:cursor-not-allowed disabled:opacity-50">
                            {saving ? 'Creating…' : 'Create invitation'}
                        </button>
                    </form>
                </aside>
            </div>
        </main>
    )
}