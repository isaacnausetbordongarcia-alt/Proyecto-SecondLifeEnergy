import StatusPill, { type PillTone } from '../../../components/ui/StatusPill'
import type { ForumThread, ThreadStatus } from '../types/forum'

const STATUS: Record<ThreadStatus, { label: string; tone: PillTone }> = {
    open: { label: 'Abierta', tone: 'info' },
    answered: { label: 'Respondida', tone: 'success' },
    closed: { label: 'Cerrada', tone: 'warning' },
}

function formatDate(value?: string) {
    if (!value) return ''
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium' }).format(date)
}

/** Una conversación del foro: título, estado, extracto, categoría y fecha. */
export default function ThreadCard({ thread }: { thread: ForumThread }) {
    // Un estado desconocido se muestra como "Abierta" en lugar de romper la tarjeta.
    const status = STATUS[thread.status as ThreadStatus] ?? STATUS.open
    const meta = [thread.categoryName, formatDate(thread.createdAt)].filter(Boolean).join(' · ')

    return (
        <article className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <h3 className="font-display text-base leading-6 font-semibold text-ink">{thread.title}</h3>
                <StatusPill tone={status.tone}>{status.label}</StatusPill>
            </div>
            <p className="line-clamp-2 text-sm leading-6 text-ink-soft">{thread.content}</p>
            {meta && <p className="text-xs text-ink-soft">{meta}</p>}
        </article>
    )
}
