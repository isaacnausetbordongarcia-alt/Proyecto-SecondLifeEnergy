import type { FormEvent } from 'react'
import Button from '../../../components/ui/Button'
import Select from '../../../components/ui/Select'
import TextField from '../../../components/ui/TextField'
import type { Role } from '../../user-role/types/user-role'

interface InvitationFormProps {
    email: string
    roleId: string
    roles: Role[]
    saving: boolean
    onEmailChange: (value: string) => void
    onRoleChange: (value: string) => void
    onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

/** Formulario para emitir una invitación con el rol inicial de la persona invitada. */
export default function InvitationForm({ email, roleId, roles, saving, onEmailChange, onRoleChange, onSubmit }: InvitationFormProps) {
    const noRoles = roles.length === 0

    return (
        <section aria-labelledby="invite-title" className="rounded-md border border-line bg-surface lg:sticky lg:top-6">
            <div className="border-b border-line px-5 py-4">
                <h2 id="invite-title" className="font-display text-base font-semibold text-ink">Nueva invitación</h2>
                <p className="text-sm text-ink-soft">Indique el correo y el rol inicial.</p>
            </div>

            <form onSubmit={onSubmit} aria-busy={saving} className="flex flex-col gap-4 px-5 py-5">
                <TextField
                    id="invite-email"
                    name="email"
                    type="email"
                    label="Correo electrónico"
                    autoComplete="email"
                    required
                    maxLength={150}
                    placeholder="nombre@ejemplo.com"
                    value={email}
                    onChange={event => onEmailChange(event.target.value)}
                    disabled={saving}
                    className="rounded-md"
                />
                <Select
                    id="invite-role"
                    label="Rol inicial"
                    required
                    value={roleId}
                    onChange={event => onRoleChange(event.target.value)}
                    disabled={saving || noRoles}
                    options={noRoles ? [{ value: '', label: 'No hay roles disponibles' }] : roles.map(role => ({ value: String(role.id), label: role.name }))}
                />

                <p className="border-l-2 border-line pl-3 text-xs leading-5 text-ink-soft">
                    La invitación tiene una validez de 7 días. El código de acceso podrá copiarse una vez creada y no se muestra en pantalla.
                </p>

                <Button type="submit" disabled={saving || noRoles} className="w-full rounded-md">
                    {saving ? 'Creando…' : 'Crear invitación'}
                </Button>
            </form>
        </section>
    )
}
