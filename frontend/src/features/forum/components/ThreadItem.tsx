import type { Question } from '../../questions/types/question'
import type { ThreadStatus } from '../types/forum'

const statusLabels: Record<ThreadStatus, string> = { open: 'Abierta', answered: 'Respondida', closed: 'Cerrada' }
const statusStyles: Record<ThreadStatus, string> = {
    open: 'bg-sle-info-bg text-sle-blue-strong',
    answered: 'bg-sle-success-bg text-sle-green-strong',
    closed: 'bg-sle-warning-bg text-sle-navy',
}

function formatDate(value?: string) {
    if (!value) return ''
    return new Intl.DateTimeFormat('es', { dateStyle: 'medium' }).format(new Date(value))
}

export default function ThreadItem({ thread, categoryName }: { thread: Question; categoryName?: string }) {
    const status = (thread.status in statusLabels ? thread.status : 'open') as ThreadStatus
    return (
        <li className="rounded-xl border border-sle-border bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <h3 className="font-display text-base font-semibold text-sle-text">{thread.title}</h3>
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[status]}`}>{statusLabels[status]}</span>
            </div>
            <p className="mt-2 line-clamp-2 text-base text-sle-text-secondary">{thread.content}</p>
            <p className="mt-3 text-xs text-sle-text-secondary">
                {[categoryName, formatDate(thread.createdAt)].filter(Boolean).join(' · ')}
            </p>
        </li>
    )
}
