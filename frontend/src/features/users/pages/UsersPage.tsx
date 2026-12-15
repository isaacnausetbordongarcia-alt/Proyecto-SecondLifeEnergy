import { Link } from 'react-router-dom'
import AdminCrudPage from '../../../components/admin/AdminCrudPage'
import { checked, text } from '../../../components/admin/formValues'
import Notice from '../../../components/ui/Notice'
import StatusPill from '../../../components/ui/StatusPill'
import { usersService } from '../services/users-movement-services'
import type { Users } from '../types/users'

export default function UsersPage() {
    return (
        <AdminCrudPage<Users>
            section="Gestión de accesos"
            resource="user"
            title="Usuarios"
            description="Cuentas registradas en la plataforma. Desactive una cuenta para impedir el acceso sin perder sus datos."
            noun={{ article: 'el', name: 'usuario' }}
            load={usersService.getAll}
            rowKey={user => String(user.id)}
            rowName={user => user.name}
            searchText={user => `${user.name} ${user.email}`}
            searchPlaceholder="Buscar por nombre o correo"
            emptyText="Todavía no hay usuarios registrados."
            columns={[
                { header: 'Nombre', cell: user => user.name, primary: true },
                { header: 'Correo electrónico', cell: user => user.email },
                {
                    header: 'Estado',
                    cell: user => user.isActive === false
                        ? <StatusPill tone="warning">Inactivo</StatusPill>
                        : <StatusPill tone="success">Activo</StatusPill>,
                },
            ]}
            fields={[
                { name: 'name', label: 'Nombre', required: true, maxLength: 150 },
                { name: 'email', label: 'Correo electrónico', type: 'email', required: true, maxLength: 150 },
                { name: 'isActive', label: 'Cuenta activa (puede iniciar sesión)', type: 'checkbox' },
            ]}
            toValues={user => ({ name: user.name, email: user.email, isActive: user.isActive !== false })}
            update={(user, values) => usersService.update(user.id, {
                name: text(values, 'name'),
                email: text(values, 'email'),
                isActive: checked(values, 'isActive'),
            })}
            remove={user => usersService.remove(user.id)}
            deleteWarning="Se perderán también sus roles asignados. Si solo quiere impedir el acceso, desactive la cuenta."
            info={
                <Notice title="Alta de usuarios por invitación">
                    Las cuentas nuevas se crean cuando la persona acepta una invitación. Para dar acceso a alguien, emita una
                    invitación desde <Link to="../invitations" className="font-semibold underline">Invitaciones</Link>.
                </Notice>
            }
        />
    )
}
