import EmptyState from '../../../components/ui/EmptyState'
import Notice from '../../../components/ui/Notice'
import PageHeader from '../../../components/ui/PageHeader'
import ResultsBar from '../../../components/ui/ResultsBar'
import { ROUTES } from '../../../config/routes'
import { useCatalog } from '../hooks/useCatalog'
import { useMaterialRequest } from '../hooks/useMaterialRequest'
import type { CatalogItem } from '../types/catalog'
import { useUrlFilters } from '../../../hooks/useUrlFilters'
import { matches, plural } from '../../../utils/text'
import CatalogFilters, { type CatalogFilterValues } from '../components/CatalogFilters'
import MaterialCard from '../components/MaterialCard'
import MaterialDetail from '../components/MaterialDetail'
import MobileRequestBar from '../components/MobileRequestBar'
import RequestPanel from '../components/RequestPanel'
import { stagger } from '../../../utils/stagger'

const FILTER_KEYS = ['q', 'tipo'] as const
const OPEN_PARAM = 'material' // ?material=1 → ficha abierta (enlace compartible)

function applyFilters(items: CatalogItem[], { query, kind }: CatalogFilterValues) {
    return items.filter(
        item => (!kind || item.kind === kind) && matches(`${item.name} ${item.description} ${item.family}`, query),
    )
}

/** Página de Catálogo (HU-03 + HU-04). Filtros y ficha abierta viven en la URL: ?q=…&tipo=kit&material=1 */
export default function CatalogPage() {
    const filters = useUrlFilters(FILTER_KEYS)
    // Un tipo desconocido en la URL (?tipo=xyz) se ignora: el desplegable mostraría "Todos" con 0 resultados.
    const kind = filters.values.tipo === 'kit' || filters.values.tipo === 'component' ? filters.values.tipo : ''
    const values: CatalogFilterValues = { query: filters.values.q, kind }
    const catalog = useCatalog()
    const request = useMaterialRequest()

    const items = catalog.status === 'ready' ? catalog.items : []
    const visible = applyFilters(items, values)
    const openItem = items.find(item => item.id === Number(filters.getParam(OPEN_PARAM)))
    const quantityOf = (id: number) => request.lines.find(line => line.itemId === id)?.quantity ?? 0

    return (
        <div className="flex flex-col gap-8">
            <PageHeader
                title="Catálogo"
                icon="box"
                tone="green"
                description="Kits y componentes para aprender, experimentar y dar una segunda vida a la energía."
                breadcrumb={[{ label: 'Inicio', to: ROUTES.home }, { label: 'Catálogo' }]}
            />

            {/* En escritorio este aviso está al final del panel "Mi solicitud" */}
            <div className="lg:hidden">
                <Notice title="Materiales para su próximo proyecto">
                    Seleccione materiales para una solicitud simulada. No se realiza compra, cobro ni envío.
                </Notice>
            </div>

            <div className="grid items-start gap-8 lg:grid-cols-[1fr_384px]">
                <section aria-label="Materiales" className="flex flex-col gap-8 lg:gap-6">
                    <CatalogFilters
                        key={filters.formKey}
                        values={values}
                        onSubmit={({ query, kind }) => filters.setFilters({ q: query, tipo: kind })}
                    />

                    <ResultsBar
                        summary={
                            catalog.status === 'loading'
                                ? 'Cargando materiales…'
                                : `${plural(visible.length, 'material', 'materiales')} · Kits y componentes`
                        }
                        showClear={filters.isFiltered}
                        onClear={filters.clear}
                    />

                    {catalog.status === 'ready' && catalog.isDemo && (
                        <Notice title="Catálogo de demostración">
                            No se ha podido cargar el catálogo del servidor; se muestran materiales de ejemplo.
                        </Notice>
                    )}

                    {catalog.status === 'ready' && visible.length === 0 && (
                        <EmptyState>No hay materiales que coincidan con la búsqueda.</EmptyState>
                    )}

                    <ul className="grid gap-5 md:grid-cols-2 lg:gap-6">
                        {visible.map((item, index) => (
                            <li key={item.id} className="motion-safe:animate-fade-up" style={stagger(index)}>
                                <MaterialCard
                                    item={item}
                                    quantityInRequest={quantityOf(item.id)}
                                    isOpen={item.id === openItem?.id}
                                    onAdd={request.add}
                                    onOpen={id => filters.setParam(OPEN_PARAM, String(id))}
                                />
                            </li>
                        ))}
                    </ul>

                    {/* Ficha en ventana emergente; `key` la reinicia si se abre otro material */}
                    {openItem && (
                        <MaterialDetail
                            key={openItem.id}
                            item={openItem}
                            quantityInRequest={quantityOf(openItem.id)}
                            onAdd={request.add}
                            onClose={() => filters.setParam(OPEN_PARAM, null)}
                        />
                    )}

                    <div className="hidden lg:block">
                        <Notice title="¿No sabe qué material elegir?">
                            Consulte la biblioteca de recursos o contacte con el equipo para preparar su proyecto.
                        </Notice>
                    </div>
                </section>

                <RequestPanel />
                <MobileRequestBar />
            </div>
        </div>
    )
}
