import type { Invitation } from '../types/invitation'

export type InvitationState = 'pending' | 'used' | 'expired'
export type StatusFilter = 'all' | InvitationState

/** Derived status: accepted if used; otherwise pending or expired by date. */
export function getStatus(invitation: Invitation): InvitationState {
    if (invitation.usedAt) return 'used'
    return new Date(invitation.expiresAt).getTime() <= Date.now() ? 'expired' : 'pending'
}

export function formatDate(value: string) {
    return new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium' }).format(new Date(value))
}

export const STATUS: Record<InvitationState, { label: string; plural: string; dot: string }> = {
    pending: { label: 'Pendiente', plural: 'Pendientes', dot: 'bg-[#c98a00]' },
    used: { label: 'Aceptada', plural: 'Aceptadas', dot: 'bg-brand-green-strong' },
    expired: { label: 'Caducada', plural: 'Caducadas', dot: 'bg-error' },
}

export const STATES: InvitationState[] = ['pending', 'used', 'expired']

export { errorMessage } from '../../../utils/apiError'
