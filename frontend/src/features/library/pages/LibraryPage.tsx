import EmptyState from '../../../components/ui/EmptyState'
import Notice from '../../../components/ui/Notice'
import PageHeader from '../../../components/ui/PageHeader'
import ResultsBar from '../../../components/ui/ResultsBar'
import { ROUTES } from '../../../config/routes'
import { useLibrary } from '../hooks/useLibrary'
import { FORMAT_LABELS, type LibraryResource } from '../types/library'
import { useUrlFilters } from '../../../hooks/useUrlFilters'
import { matches, plural } from '../../../utils/text'
import ResourceCard from '../components/ResourceCard'
import ResourceDetail from '../components/ResourceDetail'
import ResourceFilters, { type ResourceFilterValues } from '../components/ResourceFilters'
import { stagger } from '../../../utils/stagger'

const FILTER_KEYS = ['q', 'formato', 'material'] as const
const OPEN_PARAM = 'recurso' // ?recurso=1 → open resource (shareable link)

function applyFilters(items: LibraryResource[], { q, formato, material }: ResourceFilterValues) {
    return items.filter(
        item =>
            // An unknown format in the URL is ignored.
            (!Object.hasOwn(FORMAT_LABELS, formato) || item.format === formato) &&
            (!material || item.relatedMaterial === material) &&
            matches(`${item.title} ${item.summary} ${item.meta}`, q),
    )
}

/** Filters and the open resource live in the URL. */
export default function LibraryPage() {
    const filters = useUrlFilters(FILTER_KEYS)
    const library = useLibrary()

    const items = library.status === 'ready' ? library.items : []
    const visible = applyFilters(items, filters.values)
    const materials = [...new Set(items.flatMap(item => (item.relatedMaterial ? [item.relatedMaterial] : [])))]
    const openId = Number(filters.getParam(OPEN_PARAM))
    const openResource = items.find(item => item.id === openId)

    return (
        <div className="flex flex-col gap-8">
            <PageHeader
                title="Biblioteca de recursos"
                icon="book"
                tone="blue"
                description="Material educativo por formato y su relación con kits, componentes y prácticas."
                breadcrumb={[{ label: 'Inicio', to: ROUTES.home }, { label: 'Biblioteca de recursos' }]}
            />

            {/* The key includes the materials: the dropdown fills after loading and would otherwise lose the material filtered in the URL. */}
            <ResourceFilters
                key={`${filters.formKey}|${materials.join(',')}`}
                values={filters.values}
                materials={materials}
                onSubmit={filters.setFilters}
            />

            <ResultsBar
                summary={library.status === 'loading' ? 'Cargando recursos…' : `${plural(visible.length, 'recurso', 'recursos')} · Acceso público`}
                showClear={filters.isFiltered}
                onClear={filters.clear}
            />

            {library.status === 'ready' && library.isDemo && (
                <Notice title="Biblioteca de demostración">
                    No se ha podido cargar la biblioteca del servidor; se muestran recursos de ejemplo.
                </Notice>
            )}

            {library.status === 'ready' && visible.length === 0 && (
                <EmptyState>No hay recursos que coincidan con la búsqueda.</EmptyState>
            )}

            <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {visible.map((resource, index) => (
                    <li key={resource.id} className="motion-safe:animate-fade-up" style={stagger(index)}>
                        <ResourceCard
                            resource={resource}
                            isOpen={resource.id === openResource?.id}
                            onOpen={id => filters.setParam(OPEN_PARAM, String(id))}
                        />
                    </li>
                ))}
            </ul>

            {/* `key` resets the dialog when another resource is opened */}
            {openResource && <ResourceDetail key={openResource.id} resource={openResource} onClose={() => filters.setParam(OPEN_PARAM, null)} />}
        </div>
    )
}
