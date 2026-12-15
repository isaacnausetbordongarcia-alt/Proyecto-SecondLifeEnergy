import AdminCrudPage from '../../../components/admin/AdminCrudPage'
import { optionalText, text } from '../../../components/admin/formValues'
import { roleService } from '../services/role-services'
import type { Role } from '../types/role'

export default function RolesPage() {
    return (
        <AdminCrudPage<Role>
            section="Gestión de accesos"
            resource="role"
            title="Roles"
            description="Perfiles de acceso de la plataforma. Los permisos de cada rol se asignan en «Permisos por rol»."
            noun={{ article: 'el', name: 'rol' }}
            load={roleService.getAll}
            rowKey={role => String(role.id)}
            rowName={role => role.name}
            searchText={role => `${role.name} ${role.description ?? ''}`}
            searchPlaceholder="Buscar rol"
            emptyText="Todavía no hay roles."
            columns={[
                { header: 'Nombre', cell: role => role.name, primary: true },
                { header: 'Descripción', cell: role => role.description || '—' },
            ]}
            fields={[
                { name: 'name', label: 'Nombre', required: true, maxLength: 100, placeholder: 'Por ejemplo, TEACHER' },
                { name: 'description', label: 'Descripción', type: 'textarea', maxLength: 255 },
            ]}
            emptyValues={{ name: '', description: '' }}
            toValues={role => ({ name: role.name, description: role.description ?? '' })}
            create={values => roleService.create({ name: text(values, 'name'), description: optionalText(values, 'description') })}
            update={(role, values) => roleService.update(role.id, { name: text(values, 'name'), description: optionalText(values, 'description') })}
            remove={role => roleService.remove(role.id)}
            deleteWarning="Los usuarios que lo tengan asignado perderán sus permisos."
        />
    )
}
