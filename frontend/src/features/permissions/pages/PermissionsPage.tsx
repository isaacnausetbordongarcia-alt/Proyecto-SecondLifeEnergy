import AdminCrudPage from '../../../components/admin/AdminCrudPage'
import { optionalText, text } from '../../../components/admin/formValues'
import { permissionService } from '../services/permissions-services'
import type { Permissions } from '../types/permissions'

export default function PermissionsPage() {
    return (
        <AdminCrudPage<Permissions>
            section="Gestión de accesos"
            resource="permission"
            title="Permisos"
            description="Acciones que la API comprueba antes de responder, con el formato recurso:acción (por ejemplo, role:read)."
            noun={{ article: 'el', name: 'permiso' }}
            load={permissionService.getAll}
            rowKey={permission => String(permission.id)}
            rowName={permission => permission.code}
            searchText={permission => `${permission.code} ${permission.description ?? ''}`}
            searchPlaceholder="Buscar permiso"
            emptyText="Todavía no hay permisos."
            columns={[
                { header: 'Código', cell: permission => <code className="font-mono text-[13px]">{permission.code}</code>, primary: true },
                { header: 'Descripción', cell: permission => permission.description || '—' },
            ]}
            fields={[
                { name: 'code', label: 'Código', required: true, maxLength: 100, placeholder: 'recurso:acción', hint: 'Debe coincidir con el que comprueba la API, por ejemplo tag:create.' },
                { name: 'description', label: 'Descripción', type: 'textarea', maxLength: 255 },
            ]}
            emptyValues={{ code: '', description: '' }}
            toValues={permission => ({ code: permission.code, description: permission.description ?? '' })}
            create={values => permissionService.create({ code: text(values, 'code'), description: optionalText(values, 'description') })}
            update={(permission, values) => permissionService.update(permission.id, { code: text(values, 'code'), description: optionalText(values, 'description') })}
            remove={permission => permissionService.remove(permission.id)}
            deleteWarning="Los roles que lo tengan dejarán de poder realizar esa acción."
        />
    )
}
