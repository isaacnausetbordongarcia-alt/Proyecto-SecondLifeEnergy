import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import Card from '../../../components/ui/Card'
import Icon, { type IconName } from '../../../components/ui/Icon'
import Notice from '../../../components/ui/Notice'
import TextField from '../../../components/ui/TextField'
import { authService } from '../services/authService'

const BENEFITS: { icon: IconName; label: string }[] = [
    { icon: 'chat', label: 'Abrir hilos y responder en el foro' },
    { icon: 'clipboard', label: 'Guardar sus solicitudes de materiales' },
    { icon: 'shield', label: 'Gestionar el contenido según su rol' },
]

/** Formulario de acceso. Se muestra dentro de la plantilla pública (cabecera + pie). */
export default function AuthPage() {
    const [register, setRegister] = useState(false)
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [confirmation, setConfirmation] = useState('')
    const [pending, setPending] = useState(false)
    const [error, setError] = useState('')
    const submitting = useRef(false)

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (submitting.current) return
        setError('')
        if (!username.trim() || !password) return setError('Introduzca su usuario y su contraseña.')
        if (username.includes(':') || password.includes(':'))
            return setError('El servidor no admite el carácter «:» en el usuario ni en la contraseña.')
        if (register && password !== confirmation) return setError('Las contraseñas no coinciden.')
        submitting.current = true
        setPending(true)
        try {
            if (register) await authService.register({ username, password })
            else await authService.login({ username, password })
        } catch (cause) {
            setError(
                cause instanceof TypeError
                    ? 'No se ha podido conectar con el servidor. Compruebe que el servidor está en funcionamiento.'
                    : cause instanceof Error
                      ? cause.message
                      : 'No se ha podido completar la solicitud.',
            )
        } finally {
            submitting.current = false
            setPending(false)
        }
    }

    function toggleMode() {
        setRegister(value => !value)
        setPassword('')
        setConfirmation('')
        setError('')
    }

    return (
        <section
            aria-labelledby="auth-title"
            className={`relative grid items-center gap-8 overflow-hidden rounded-lg bg-ink px-5 py-8 sm:px-8 lg:grid-cols-[1fr_minmax(0,460px)] lg:gap-16 lg:px-12 lg:py-12`}
        >

            {/* Columna informativa */}
            <div className="flex flex-col items-start gap-6">
                <Badge tone="onDark">Acceso por invitación</Badge>
                <h1 id="auth-title" className="font-display text-4xl font-semibold text-white sm:text-5xl sm:leading-[1.15]">
                    {register ? 'Activar cuenta' : 'Iniciar sesión'}
                </h1>
                <p className="max-w-xl text-base leading-7 text-white/75">
                    El contenido es de consulta pública. Para participar se requiere una cuenta creada a partir de una
                    invitación del equipo del proyecto.
                </p>
                <ul className="flex flex-col gap-3">
                    {BENEFITS.map(benefit => (
                        <li key={benefit.label} className="flex items-center gap-3 text-sm text-white/90">
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-white/10 text-brand-green">
                                <Icon name={benefit.icon} size={18} />
                            </span>
                            {benefit.label}
                        </li>
                    ))}
                </ul>
            </div>

            {/* Tarjeta del formulario */}
            <Card padding="p-6 sm:p-8" className="flex flex-col gap-6">
                <div className="flex flex-col gap-1">
                    <h2 className="font-display text-2xl leading-7 font-semibold text-ink">
                        {register ? 'Crear cuenta' : 'Acceso a la cuenta'}
                    </h2>
                    <p className="text-sm text-ink-soft">
                        {register ? 'Elija un usuario y una contraseña.' : 'Introduzca sus datos de acceso.'}
                    </p>
                </div>

                <form onSubmit={submit} className="flex flex-col gap-5" aria-busy={pending} noValidate>
                    <TextField
                        id="username"
                        name="username"
                        label="Usuario"
                        autoComplete="username"
                        required
                        value={username}
                        onChange={event => setUsername(event.target.value)}
                        disabled={pending}
                    />
                    <TextField
                        id="password"
                        name="password"
                        type="password"
                        label="Contraseña"
                        autoComplete={register ? 'new-password' : 'current-password'}
                        required
                        value={password}
                        onChange={event => setPassword(event.target.value)}
                        disabled={pending}
                    />
                    {register && (
                        <TextField
                            id="confirmation"
                            name="confirmation"
                            type="password"
                            label="Repita la contraseña"
                            autoComplete="new-password"
                            required
                            value={confirmation}
                            onChange={event => setConfirmation(event.target.value)}
                            disabled={pending}
                        />
                    )}

                    {error && <Notice tone="error">{error}</Notice>}

                    <Button type="submit" disabled={pending} className="w-full">
                        {pending ? 'Conectando…' : register ? 'Crear cuenta' : 'Iniciar sesión'}
                    </Button>
                </form>

                <p className="border-t border-line pt-5 text-center text-sm text-ink-soft">
                    {register ? '¿Ya dispone de una cuenta? ' : '¿Ha recibido una invitación? '}
                    <button
                        type="button"
                        disabled={pending}
                        onClick={toggleMode}
                        className="font-semibold text-action hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action disabled:opacity-60"
                    >
                        {register ? 'Inicie sesión' : 'Cree su cuenta'}
                    </button>
                </p>
            </Card>
        </section>
    )
}
