import type { Invitation } from '../types/invitation'

export type InvitationState = 'pending' | 'used' | 'expired'
export type StatusFilter = 'all' | InvitationState

/** El estado se calcula: aceptada si tiene fecha de uso; si no, pendiente o caducada según la fecha. */
export function getStatus(invitation: Invitation): InvitationState {
    if (invitation.usedAt) return 'used'
    return new Date(invitation.expiresAt).getTime() <= Date.now() ? 'expired' : 'pending'
}

export function formatDate(value: string) {
    return new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium' }).format(new Date(value))
}

/** Texto y color de cada estado (mismos colores en el resumen, los filtros y la lista). */
export const STATUS: Record<InvitationState, { label: string; plural: string; dot: string }> = {
    pending: { label: 'Pendiente', plural: 'Pendientes', dot: 'bg-[#c98a00]' },
    used: { label: 'Aceptada', plural: 'Aceptadas', dot: 'bg-brand-green-strong' },
    expired: { label: 'Caducada', plural: 'Caducadas', dot: 'bg-error' },
}

export const STATES: InvitationState[] = ['pending', 'used', 'expired']

/** Mensaje de error en español: si no hay conexión, el navegador lanza un TypeError en inglés ("Failed to fetch"). */
export function errorMessage(cause: unknown, fallback: string) {
    if (cause instanceof TypeError) return 'No se ha podido conectar con el servidor. Compruebe que el servidor está en funcionamiento.'
    return cause instanceof Error ? cause.message : fallback
}
