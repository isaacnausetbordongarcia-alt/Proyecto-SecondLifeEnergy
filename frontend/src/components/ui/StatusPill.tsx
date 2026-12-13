import type { ReactNode } from 'react'

export type PillTone = 'success' | 'info' | 'warning' | 'error'

const tones: Record<PillTone, { pill: string; dot: string }> = {
    success: { pill: 'bg-success-soft text-brand-green-strong', dot: 'bg-brand-green-strong' },
    info: { pill: 'bg-info-soft text-action font-semibold', dot: 'bg-action' },
    warning: { pill: 'bg-sle-warning-bg text-[#8a5a00]', dot: 'bg-[#8a5a00]' },
    error: { pill: 'bg-error-soft text-error', dot: 'bg-error' },
}

/** Píldora con punto de color: estados ("Disponible") o formatos ("PDF", "Vídeo"). */
export default function StatusPill({ tone, children }: { tone: PillTone; children: ReactNode }) {
    return (
        <span className={`flex h-7 shrink-0 items-center gap-2 rounded-full px-3 text-xs ${tones[tone].pill}`}>
            <span className={`size-[5px] rounded-sm ${tones[tone].dot}`} aria-hidden="true" />
            {children}
        </span>
    )
}
