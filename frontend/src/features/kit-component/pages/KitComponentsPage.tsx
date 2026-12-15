import AdminCrudPage from '../../../components/admin/AdminCrudPage'
import { integer } from '../../../components/admin/formValues'
import { useLookup } from '../../../hooks/useLookup'
import { articleService } from '../../article/service/article-service'
import { kitComponentService } from '../services/kit-component-services'
import type { KitComponent } from '../types/kit-component'

export default function KitComponentsPage() {
    const articles = useLookup(articleService.getAll)
    const articleName = new Map(articles.items.map(article => [article.id, article.name]))
    const nameOf = (id: number) => articleName.get(id) ?? `Artículo ${id}`
    // Articles of type "kit" are kits; any other type is a component.
    const kits = articles.items.filter(article => article.type === 'kit')
    const components = articles.items.filter(article => article.type !== 'kit')

    return (
        <AdminCrudPage<KitComponent>
            section="Catálogo"
            resource="kit-component"
            title="Componentes del kit"
            description="Componentes que forman cada kit y la cantidad de unidades incluidas."
            noun={{ article: 'el', name: 'componente del kit' }}
            load={kitComponentService.getAll}
            rowKey={row => `${row.kitId}-${row.componentId}`}
            rowName={row => `${nameOf(row.kitId)} · ${nameOf(row.componentId)}`}
            searchText={row => `${nameOf(row.kitId)} ${nameOf(row.componentId)}`}
            searchPlaceholder="Buscar por kit o componente"
            emptyText="Todavía no se ha definido la composición de ningún kit."
            columns={[
                { header: 'Kit', cell: row => nameOf(row.kitId), primary: true },
                { header: 'Componente', cell: row => nameOf(row.componentId) },
                { header: 'Cantidad', cell: row => row.quantity, numeric: true },
            ]}
            fields={[
                { name: 'kitId', label: 'Kit', type: 'select', required: true, createOnly: true, options: kits.map(kit => ({ value: String(kit.id), label: kit.name })) },
                { name: 'componentId', label: 'Componente', type: 'select', required: true, createOnly: true, options: components.map(component => ({ value: String(component.id), label: component.name })) },
                { name: 'quantity', label: 'Cantidad', type: 'number', required: true, min: 1 },
            ]}
            emptyValues={{ kitId: '', componentId: '', quantity: '1' }}
            toValues={row => ({ kitId: String(row.kitId), componentId: String(row.componentId), quantity: String(row.quantity) })}
            validate={values => integer(values, 'quantity') >= 1 ? null : 'La cantidad debe ser un número entero mayor o igual que 1.'}
            create={values => kitComponentService.create({
                kitId: integer(values, 'kitId'),
                componentId: integer(values, 'componentId'),
                quantity: integer(values, 'quantity'),
            })}
            update={(row, values) => kitComponentService.updateQuantity(row.kitId, row.componentId, integer(values, 'quantity'))}
            remove={row => kitComponentService.remove(row.kitId, row.componentId)}
        />
    )
}
