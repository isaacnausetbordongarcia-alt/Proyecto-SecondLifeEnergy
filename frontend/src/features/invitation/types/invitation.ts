// features/invitations/types/invitation.ts
export type InvitationStatus = 'pending' | 'used' | 'expired'

export interface Invitation {
    id: number
    email: string
    roleId: number              
    invitedById: number
    token?: string              
    status?: InvitationStatus
    expiresAt: string
    usedAt?: string | null
    createdAt?: string
    updatedAt?: string
}

export interface InvitationPayload {
    email: string
    roleId: number
    /** Inviting user (from the session). The updated backend takes it from the token. */
    invitedById?: number
}

export interface AcceptInvitationPayload {
    token: string
    name: string
    password: string
}