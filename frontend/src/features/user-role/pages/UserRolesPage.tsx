import AdminCrudPage from '../../../components/admin/AdminCrudPage'
import { integer } from '../../../components/admin/formValues'
import { useLookup } from '../../../hooks/useLookup'
import { formatDate } from '../../../utils/date'
import { roleService } from '../../role/services/role-services'
import { usersService } from '../../users/services/users-movement-services'
import { userRoleService } from '../services/user-role-services'
import type { UserRole } from '../types/user-role'

export default function UserRolesPage() {
    const users = useLookup(usersService.getAll)
    const roles = useLookup(roleService.getAll)
    const userName = new Map(users.items.map(user => [user.id, `${user.name} (${user.email})`]))
    const roleName = new Map(roles.items.map(role => [role.id, role.name]))
    const userOf = (row: UserRole) => userName.get(row.userId) ?? `Usuario ${row.userId}`
    const roleOf = (row: UserRole) => roleName.get(row.roleId) ?? `Rol ${row.roleId}`

    return (
        <AdminCrudPage<UserRole>
            section="Gestión de accesos"
            resource="user-role"
            title="Usuarios y roles"
            description="Roles asignados a cada usuario. Para cambiar el rol de alguien, asigne el nuevo y elimine el anterior."
            noun={{ article: 'la', name: 'asignación' }}
            load={userRoleService.getAll}
            rowKey={row => `${row.userId}-${row.roleId}`}
            rowName={row => `${userOf(row)} · ${roleOf(row)}`}
            searchText={row => `${userOf(row)} ${roleOf(row)}`}
            searchPlaceholder="Buscar por usuario o rol"
            emptyText="Ningún usuario tiene roles asignados."
            columns={[
                { header: 'Usuario', cell: userOf, primary: true },
                { header: 'Rol', cell: roleOf },
                { header: 'Asignado el', cell: row => formatDate(row.assignedAt) },
            ]}
            fields={[
                { name: 'userId', label: 'Usuario', type: 'select', required: true, options: users.items.map(user => ({ value: String(user.id), label: `${user.name} (${user.email})` })) },
                { name: 'roleId', label: 'Rol', type: 'select', required: true, options: roles.items.map(role => ({ value: String(role.id), label: role.name })) },
            ]}
            emptyValues={{ userId: '', roleId: '' }}
            create={values => userRoleService.create({ userId: integer(values, 'userId'), roleId: integer(values, 'roleId') })}
            remove={row => userRoleService.remove(row.userId, row.roleId)}
            deleteWarning="El usuario perderá los permisos de ese rol."
        />
    )
}
