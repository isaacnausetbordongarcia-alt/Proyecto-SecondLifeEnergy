import type { Question } from '../../questions/types/question'
import OutlineButton from './OutlineButton'
import EmptyThreads from './EmptyThreads'
import ThreadItem from './ThreadItem'
import Icon from '../../../components/ui/Icon'
import DisplayTitle from '../../../components/ui/DisplayTitle'

interface ConversationsPanelProps {
    threads: Question[]
    categoryNames: Map<number, string>
    topicLabel: string
    loading: boolean
    error: string
    isGuest: boolean
    onRetry: () => void
    onLogin: () => void
}

export default function ConversationsPanel({
    threads, categoryNames, topicLabel, loading, error, isGuest, onRetry, onLogin,
}: ConversationsPanelProps) {
    return (
        <section aria-labelledby="forum-threads-title" className="flex-1 min-w-0 space-y-5 rounded-xl border border-sle-border-subtle bg-sle-surface p-5 sm:p-7">
            <header>
                <DisplayTitle id="forum-threads-title">Conversaciones</DisplayTitle>
                <p className="text-base text-sle-text-secondary">
                    {topicLabel}{isGuest ? ' · Lectura pública' : ''}
                </p>
            </header>

            <div aria-live="polite" aria-busy={loading}>
                {loading ? (
                    <p className="rounded-xl bg-sle-base px-6 py-11 text-center text-base text-sle-text-secondary">Cargando conversaciones…</p>
                ) : threads.length > 0 ? (
                    <ul className="space-y-3">
                        {threads.map(thread => (
                            <ThreadItem key={thread.id} thread={thread} categoryName={categoryNames.get(thread.categoryId)} />
                        ))}
                    </ul>
                ) : error && isGuest ? (
                    <EmptyThreads />
                ) : error ? (
                    <EmptyThreads title="No se pudieron cargar las conversaciones" message={error} action={{ label: 'Reintentar', onClick: onRetry }} />
                ) : (
                    <EmptyThreads />
                )}
            </div>

            {isGuest && (
                <>
                    <p className="flex items-center gap-2 text-xs text-sle-text-secondary">
                        <Icon name="lock" />
                        Para abrir un hilo o responder, accede con tu cuenta invitada
                    </p>
                    <OutlineButton onClick={onLogin} className="w-full sm:w-auto">Iniciar sesión</OutlineButton>
                </>
            )}
        </section>
    )
}
