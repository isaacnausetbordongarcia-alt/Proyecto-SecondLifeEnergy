import AdminCrudPage from '../../../components/admin/AdminCrudPage'
import { integer, optionalText, text } from '../../../components/admin/formValues'
import Notice from '../../../components/ui/Notice'
import StatusPill, { type PillTone } from '../../../components/ui/StatusPill'
import { useLookup } from '../../../hooks/useLookup'
import { getSessionUserId } from '../../../services/session'
import { formatDate } from '../../../utils/date'
import { articleService } from '../../article/service/article-service'
import { usersService } from '../../users/services/users-movement-services'
import { stockMovementService } from '../services/stock-movement-services'
import type { StockMovement, StockMovementType } from '../types/stock-movement'

const TYPES: Record<StockMovementType, { label: string; tone: PillTone }> = {
    in: { label: 'Entrada', tone: 'success' },
    out: { label: 'Salida', tone: 'warning' },
    adjustment: { label: 'Ajuste', tone: 'info' },
}

/** Out movements subtract stock: show the sign ("+5", "-2"). */
function signedQuantity(row: StockMovement) {
    const value = row.type === 'out' ? -row.quantity : row.quantity
    return value > 0 ? `+${value}` : String(value)
}

export default function StockMovementsPage() {
    const articles = useLookup(articleService.getAll)
    const users = useLookup(usersService.getAll)
    const articleName = new Map(articles.items.map(article => [article.id, article.name]))
    const userName = new Map(users.items.map(user => [user.id, user.name]))
    const articleOf = (row: StockMovement) => articleName.get(row.articleId) ?? `Artículo ${row.articleId}`
    const userOf = (row: StockMovement) => userName.get(row.userId) ?? `Usuario ${row.userId}`

    return (
        <AdminCrudPage<StockMovement>
            section="Catálogo"
            resource="stock-movement"
            title="Movimientos de stock"
            description="Entradas, salidas y ajustes del inventario. Es un histórico: los movimientos no se editan ni se eliminan."
            noun={{ article: 'el', name: 'movimiento' }}
            load={stockMovementService.getAll}
            rowKey={row => String(row.id)}
            rowName={row => `${TYPES[row.type]?.label ?? row.type} de ${articleOf(row)}`}
            searchText={row => `${articleOf(row)} ${row.reason ?? ''} ${userOf(row)} ${TYPES[row.type]?.label ?? ''}`}
            searchPlaceholder="Buscar por artículo, motivo o usuario"
            emptyText="Todavía no se ha registrado ningún movimiento."
            columns={[
                { header: 'Artículo', cell: articleOf, primary: true },
                {
                    header: 'Tipo',
                    cell: row => TYPES[row.type] ? <StatusPill tone={TYPES[row.type].tone}>{TYPES[row.type].label}</StatusPill> : row.type,
                },
                { header: 'Cantidad', cell: signedQuantity, numeric: true },
                { header: 'Motivo', cell: row => row.reason || '—' },
                { header: 'Registrado por', cell: userOf },
                { header: 'Fecha', cell: row => formatDate(row.createdAt) },
            ]}
            fields={[
                { name: 'articleId', label: 'Artículo', type: 'select', required: true, options: articles.items.map(article => ({ value: String(article.id), label: article.name })) },
                { name: 'type', label: 'Tipo de movimiento', type: 'select', required: true, options: Object.entries(TYPES).map(([value, { label }]) => ({ value, label })) },
                { name: 'quantity', label: 'Cantidad', type: 'number', required: true, hint: 'Positiva en entradas y salidas. En un ajuste, use un número negativo para restar.' },
                { name: 'reason', label: 'Motivo', maxLength: 255, placeholder: 'Donación, solicitud, recuento…' },
            ]}
            emptyValues={{ articleId: '', type: 'in', quantity: '1', reason: '' }}
            validate={values => {
                const quantity = Number(text(values, 'quantity'))
                if (!Number.isInteger(quantity) || quantity === 0) return 'La cantidad debe ser un número entero distinto de 0.'
                if (text(values, 'type') !== 'adjustment' && quantity < 0) return 'En entradas y salidas la cantidad debe ser positiva.'
                if (!getSessionUserId()) return 'No se ha podido identificar su usuario. Cierre sesión y vuelva a iniciarla.'
                return null
            }}
            create={values => stockMovementService.create({
                articleId: integer(values, 'articleId'),
                userId: getSessionUserId() ?? 0,
                type: text(values, 'type') as StockMovementType,
                quantity: integer(values, 'quantity'),
                reason: optionalText(values, 'reason'),
            })}
            info={
                <Notice title="Registro a su nombre">
                    Cada movimiento nuevo queda registrado con su usuario y la fecha actual.
                </Notice>
            }
        />
    )
}
