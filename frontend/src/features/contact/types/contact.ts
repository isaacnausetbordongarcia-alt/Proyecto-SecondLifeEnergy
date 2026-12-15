export interface ContactValues {
    name: string
    email: string
    reason: string
    message: string
    consent: boolean
}

export type ContactField = 'name' | 'email' | 'message' | 'consent'
export type ContactErrors = Partial<Record<ContactField, string>>
export type SubmitStatus = 'idle' | 'sending' | 'sent'
