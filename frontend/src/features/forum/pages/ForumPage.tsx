import Button, { ButtonLink } from '../../../components/ui/Button'
import Icon from '../../../components/ui/Icon'
import Notice from '../../../components/ui/Notice'
import PageHeader from '../../../components/ui/PageHeader'
import { ROUTES } from '../../../config/routes'
import { useSession } from '../../../hooks/useSession'
import { useUrlFilters } from '../../../hooks/useUrlFilters'
import { matches } from '../../../utils/text'
import CategoryList from '../components/CategoryList'
import ConversationsPanel from '../components/ConversationsPanel'
import ForumFilters from '../components/ForumFilters'
import { useForum } from '../hooks/useForum'
import type { ForumThread } from '../types/forum'

const FILTER_KEYS = ['q', 'tema'] as const

/** Página Foro: lectura pública de las preguntas por tema. Participar requiere una cuenta invitada. */
export default function ForumPage() {
    const filters = useUrlFilters(FILTER_KEYS)
    const { state, reload } = useForum()
    const session = useSession()

    const categories = state.status === 'ready' ? state.categories : []
    const categoryNames = new Map(categories.map(category => [String(category.id), category.name]))
    const activeCategory = categoryNames.get(filters.values.tema)

    const threads: ForumThread[] = state.status === 'ready'
        ? state.questions
            .filter(question => !filters.values.tema || String(question.categoryId) === filters.values.tema)
            .filter(question => matches(`${question.title} ${question.content}`, filters.values.q))
            .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? '') || b.id - a.id)
            .map(question => ({ ...question, categoryName: categoryNames.get(String(question.categoryId)) }))
        : []

    return (
        <div className="flex flex-col gap-8">
            <PageHeader
                title="Foro"
                icon="chat"
                tone="navy"
                description="Comparta dudas, experiencias y recursos con la comunidad. Consulte los hilos por tema y participe con su cuenta invitada."
                breadcrumb={[{ label: 'Inicio', to: ROUTES.home }, { label: 'Foro' }]}
            />

            {session ? (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-ink-soft">Ha iniciado sesión como {session.username}.</p>
                    {/* La creación de hilos todavía no está conectada con la API */}
                    <Button disabled title="Disponible próximamente">
                        <Icon name="plus" size={18} />
                        Nuevo hilo · Próximamente
                    </Button>
                </div>
            ) : (
                <div className="flex flex-col gap-3">
                    <Notice title="Modo de lectura pública">
                        Puede leer los hilos sin iniciar sesión. Para abrir un hilo o responder se necesita una cuenta invitada; no hay registro abierto.
                    </Notice>
                    <ButtonLink to={ROUTES.login} variant="secondary" className="self-start">
                        <Icon name="lock" size={18} />
                        Iniciar sesión para participar
                    </ButtonLink>
                </div>
            )}

            {/* `key` reinicia el formulario cuando cambian los filtros o terminan de cargar los temas */}
            <ForumFilters
                key={`${filters.formKey}|${categories.length}`}
                values={filters.values}
                categories={categories}
                onSubmit={filters.setFilters}
            />

            <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
                {state.status === 'ready' && (
                    <CategoryList
                        categories={categories}
                        activeId={filters.values.tema}
                        onSelect={id => filters.setParam('tema', id || null)}
                    />
                )}
                <ConversationsPanel
                    threads={threads}
                    topicLabel={activeCategory ?? 'Todos los temas'}
                    loading={state.status === 'loading'}
                    error={state.status === 'error' ? state.message : null}
                    onRetry={reload}
                />
            </div>
        </div>
    )
}
