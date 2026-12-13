import { useForum } from '../hooks/useForum'
import { getSession } from '../../../services/session'
import ForumIntro from '../components/ForumIntro'
import ReadOnlyBanner from '../components/ReadOnlyBanner'
import ForumToolbar from '../components/ForumToolbar'
import CategoryList from '../components/CategoryList'
import ConversationsPanel from '../components/ConversationsPanel'

interface ForumPageProps {
    /** Se llama cuando una persona sin sesión intenta participar */
    onLogin: () => void
    /** Se llama al pulsar "Nuevo hilo" con sesión activa */
    onNewThread?: () => void
}

export default function ForumPage({ onLogin, onNewThread }: ForumPageProps) {
    const forum = useForum()
    const isGuest = !getSession()

    return (
        <main className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-12 lg:pb-24">
            <ForumIntro />

            {isGuest && <ReadOnlyBanner />}

            <div className="mt-6">
                <ForumToolbar
                    categories={forum.categories}
                    categoryId={forum.categoryId}
                    query={forum.draftQuery}
                    canCreate={!isGuest}
                    onQueryChange={forum.setDraftQuery}
                    onCategoryChange={forum.setCategoryId}
                    onSearch={forum.search}
                    onNewThread={isGuest ? onLogin : (onNewThread ?? (() => undefined))}
                />
            </div>

            <div className="mt-10 flex flex-col gap-8 lg:flex-row lg:items-start">
                <CategoryList categories={forum.categories} activeId={forum.categoryId} onSelect={forum.setCategoryId} />
                <ConversationsPanel
                    threads={forum.threads}
                    categoryNames={forum.categoryNames}
                    topicLabel={forum.activeCategory?.name ?? 'Todos los temas'}
                    loading={forum.loading}
                    error={forum.error}
                    isGuest={isGuest}
                    onRetry={forum.reload}
                    onLogin={onLogin}
                />
            </div>
        </main>
    )
}
