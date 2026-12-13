import type { ReactNode } from 'react'
import Icon from './Icon'

type NoticeTone = 'info' | 'success' | 'error'

const tones: Record<NoticeTone, string> = {
    info: 'bg-info-soft text-action',
    success: 'bg-success-soft text-brand-green-strong',
    error: 'bg-error-soft text-error',
}

interface NoticeProps {
    title?: string
    tone?: NoticeTone
    children: ReactNode
}

/** Aviso destacado: informativo, de éxito o de error. */
export default function Notice({ title, tone = 'info', children }: NoticeProps) {
    return (
        <div className={`flex gap-3 rounded-lg p-4 ${tones[tone]}`} role={tone === 'error' ? 'alert' : 'note'}>
            <Icon name="info" size={20} className="mt-0.5 shrink-0" />
            <div className="flex flex-col gap-1">
                {title && <p className="text-sm font-semibold">{title}</p>}
                <p className="text-sm leading-5">{children}</p>
            </div>
        </div>
    )
}
