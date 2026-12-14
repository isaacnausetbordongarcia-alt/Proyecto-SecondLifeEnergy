import AdminCrudPage from '../../../components/admin/AdminCrudPage'
import { integer } from '../../../components/admin/formValues'
import { useLookup } from '../../../hooks/useLookup'
import { permissionService } from '../../permissions/services/permissions-services'
import { roleService } from '../../role/services/role-services'
import { rolePermissionService } from '../services/role-permission-services'
import type { RolePermission } from '../types/role-permission'

export default function RolePermissionsPage() {
    const roles = useLookup(roleService.getAll)
    const permissions = useLookup(permissionService.getAll)
    const roleName = new Map(roles.items.map(role => [role.id, role.name]))
    const permissionById = new Map(permissions.items.map(permission => [permission.id, permission]))
    const roleOf = (row: RolePermission) => roleName.get(row.roleId) ?? `Rol ${row.roleId}`
    const codeOf = (row: RolePermission) => permissionById.get(row.permissionId)?.code ?? `Permiso ${row.permissionId}`

    return (
        <AdminCrudPage<RolePermission>
            section="Gestión de accesos"
            resource="role-permission"
            title="Permisos por rol"
            description="Acciones que puede realizar cada rol. Los cambios se aplican en la siguiente petición de los usuarios con ese rol."
            noun={{ article: 'el', name: 'permiso asignado' }}
            load={rolePermissionService.getAll}
            rowKey={row => `${row.roleId}-${row.permissionId}`}
            rowName={row => `${roleOf(row)} · ${codeOf(row)}`}
            searchText={row => `${roleOf(row)} ${codeOf(row)}`}
            searchPlaceholder="Buscar por rol o permiso"
            emptyText="Ningún rol tiene permisos asignados."
            columns={[
                { header: 'Rol', cell: roleOf, primary: true },
                { header: 'Permiso', cell: row => <code className="font-mono text-[13px]">{codeOf(row)}</code> },
                { header: 'Descripción', cell: row => permissionById.get(row.permissionId)?.description || '—' },
            ]}
            fields={[
                { name: 'roleId', label: 'Rol', type: 'select', required: true, options: roles.items.map(role => ({ value: String(role.id), label: role.name })) },
                { name: 'permissionId', label: 'Permiso', type: 'select', required: true, options: permissions.items.map(permission => ({ value: String(permission.id), label: permission.code })) },
            ]}
            emptyValues={{ roleId: '', permissionId: '' }}
            create={values => rolePermissionService.create({ roleId: integer(values, 'roleId'), permissionId: integer(values, 'permissionId') })}
            remove={row => rolePermissionService.remove(row.roleId, row.permissionId)}
            deleteWarning="Los usuarios con ese rol dejarán de poder realizar esa acción."
        />
    )
}
