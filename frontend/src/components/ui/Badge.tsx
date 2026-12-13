import type { ReactNode } from 'react'

type BadgeTone = 'success' | 'neutral' | 'onDark'

const tones: Record<BadgeTone, string> = {
    success: 'bg-success-soft text-brand-green-strong',
    neutral: 'bg-page text-ink-soft',
    onDark: 'bg-white/10 text-brand-green',
}

/** Etiqueta pequeña en forma de píldora (p. ej. "UN ESPACIO PARA APRENDER", "BORRADOR"). */
export default function Badge({ children, tone = 'success' }: { children: ReactNode; tone?: BadgeTone }) {
    return <span className={`inline-flex rounded-full px-3 py-2 text-xs uppercase ${tones[tone]}`}>{children}</span>
}
