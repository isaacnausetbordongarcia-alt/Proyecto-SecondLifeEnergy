import AdminCrudPage from '../../../components/admin/AdminCrudPage'
import { optionalText, text } from '../../../components/admin/formValues'
import StatusPill, { type PillTone } from '../../../components/ui/StatusPill'
import { requestsService } from '../services/requests-services'
import type { Requests } from '../types/requests'

const STATUS: Record<string, { label: string; tone: PillTone }> = {
    pending: { label: 'Pendiente', tone: 'warning' },
    in_progress: { label: 'En curso', tone: 'info' },
    completed: { label: 'Completada', tone: 'success' },
    cancelled: { label: 'Cancelada', tone: 'error' },
}

export default function RequestsPage() {
    return (
        <AdminCrudPage<Requests>
            section="Catálogo"
            resource="request"
            title="Solicitudes"
            description="Solicitudes de material recibidas. Actualice el estado a medida que se tramitan."
            noun={{ article: 'la', name: 'solicitud' }}
            load={requestsService.getAll}
            rowKey={request => String(request.id)}
            rowName={request => request.reference}
            searchText={request => `${request.reference} ${request.contactName} ${request.contactEmail}`}
            searchPlaceholder="Buscar por referencia o contacto"
            emptyText="Todavía no se ha recibido ninguna solicitud."
            columns={[
                { header: 'Referencia', cell: request => request.reference, primary: true },
                { header: 'Contacto', cell: request => request.contactName },
                { header: 'Correo electrónico', cell: request => request.contactEmail },
                {
                    header: 'Estado',
                    cell: request => {
                        const status = STATUS[request.status ?? 'pending']
                        return status ? <StatusPill tone={status.tone}>{status.label}</StatusPill> : request.status
                    },
                },
            ]}
            fields={[
                { name: 'reference', label: 'Referencia', required: true, maxLength: 50, placeholder: 'Por ejemplo, SOL-2026-001' },
                { name: 'contactName', label: 'Persona de contacto', required: true, maxLength: 150 },
                { name: 'contactEmail', label: 'Correo electrónico', type: 'email', required: true, maxLength: 150 },
                { name: 'status', label: 'Estado', type: 'select', required: true, options: Object.entries(STATUS).map(([value, { label }]) => ({ value, label })) },
                { name: 'notes', label: 'Observaciones', type: 'textarea' },
            ]}
            emptyValues={{ reference: '', contactName: '', contactEmail: '', status: 'pending', notes: '' }}
            toValues={request => ({
                reference: request.reference,
                contactName: request.contactName,
                contactEmail: request.contactEmail,
                status: request.status ?? 'pending',
                notes: request.notes ?? '',
            })}
            create={values => requestsService.create(toPayload(values))}
            update={(request, values) => requestsService.update(request.id, toPayload(values))}
            remove={request => requestsService.remove(request.id)}
            deleteWarning="Se eliminarán también los materiales incluidos en la solicitud."
        />
    )
}

function toPayload(values: Record<string, string | boolean>) {
    return {
        reference: text(values, 'reference'),
        contactName: text(values, 'contactName'),
        contactEmail: text(values, 'contactEmail'),
        status: text(values, 'status'),
        notes: optionalText(values, 'notes'),
    }
}
