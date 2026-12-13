import Button from '../../../components/ui/Button'
import EmptyState from '../../../components/ui/EmptyState'
import Notice from '../../../components/ui/Notice'
import { stagger } from '../../../utils/stagger'
import type { ForumThread } from '../types/forum'
import ThreadCard from './ThreadCard'

interface ConversationsPanelProps {
    threads: ForumThread[]
    /** Tema elegido ("Todos los temas" si no hay filtro). */
    topicLabel: string
    loading: boolean
    error: string | null
    onRetry: () => void
}

/** Panel principal del foro: lista de conversaciones, o el estado de carga / error / vacío. */
export default function ConversationsPanel({ threads, topicLabel, loading, error, onRetry }: ConversationsPanelProps) {
    return (
        <section aria-labelledby="forum-threads-title" className="flex min-w-0 flex-1 flex-col gap-5 rounded-lg border border-line bg-surface p-5 lg:p-6">
            <header className="flex flex-col gap-1">
                <h2 id="forum-threads-title" className="font-display text-2xl leading-8 font-semibold text-ink">
                    Conversaciones
                </h2>
                <p className="text-sm text-ink-soft">{topicLabel}</p>
            </header>

            <div aria-live="polite" aria-busy={loading}>
                {loading ? (
                    <p className="rounded-lg bg-page px-6 py-10 text-center text-ink-soft">Cargando conversaciones…</p>
                ) : error ? (
                    <div className="flex flex-col items-start gap-3">
                        <Notice tone="error" title="No se han podido cargar las conversaciones">
                            {error}
                        </Notice>
                        <Button variant="secondary" onClick={onRetry}>
                            Reintentar
                        </Button>
                    </div>
                ) : threads.length === 0 ? (
                    <EmptyState>No hay conversaciones que coincidan con la búsqueda.</EmptyState>
                ) : (
                    <ul className="flex flex-col gap-3">
                        {threads.map((thread, index) => (
                            <li key={thread.id} className="motion-safe:animate-fade-up" style={stagger(index)}>
                                <ThreadCard thread={thread} />
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </section>
    )
}
