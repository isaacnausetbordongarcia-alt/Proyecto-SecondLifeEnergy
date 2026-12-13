import { Link } from 'react-router-dom'
import Button from '../../../components/ui/Button'
import Select from '../../../components/ui/Select'
import TextArea from '../../../components/ui/TextArea'
import TextField from '../../../components/ui/TextField'
import { ROUTES } from '../../../config/routes'
import { CONTACT_REASONS, MESSAGE_MAX_LENGTH } from '../data/contact'
import { useContactForm } from '../hooks/useContactForm'
import ContactSuccess from './ContactSuccess'

const REASON_OPTIONS = [
    { value: '', label: 'Seleccione un motivo' },
    ...CONTACT_REASONS.map(reason => ({ value: reason, label: reason })),
]

/** Formulario de contacto con validación al salir de cada campo y al enviar. */
export default function ContactForm() {
    const form = useContactForm()
    const { values, errors, status } = form
    const sending = status === 'sending'

    if (status === 'sent') return <ContactSuccess onReset={form.reset} />

    return (
        <section aria-labelledby="contact-form-title" className="flex flex-col gap-6 rounded-lg border border-line bg-surface p-5 lg:p-8">
            <header className="flex flex-col gap-2">
                <h2 id="contact-form-title" className="font-display text-2xl leading-8 font-semibold text-ink">
                    Formulario de contacto
                </h2>
                <p className="text-sm leading-6 text-ink-soft">
                    Utilice este formulario para plantear una duda sobre el proyecto. Los campos marcados con * son obligatorios.
                </p>
            </header>

            <form onSubmit={form.onSubmit} noValidate className="flex flex-col gap-5">
                <div className="grid gap-5 sm:grid-cols-2">
                    <TextField id="contact-name" name="name" label="Nombre" required autoComplete="name"
                        value={values.name} error={errors.name}
                        onChange={form.onChange} onBlur={form.onBlur('name')} />
                    <TextField id="contact-email" name="email" type="email" label="Correo electrónico" required
                        autoComplete="email" inputMode="email" hint="Se utilizará solo para responder a su consulta."
                        value={values.email} error={errors.email}
                        onChange={form.onChange} onBlur={form.onBlur('email')} />
                </div>

                <Select id="contact-reason" name="reason" label="Motivo de la consulta" options={REASON_OPTIONS}
                    value={values.reason} onChange={form.onChange} />

                <TextArea id="contact-message" name="message" label="Mensaje" required rows={5}
                    maxLength={MESSAGE_MAX_LENGTH} hint={`No incluya contraseñas ni información sensible. Máximo ${MESSAGE_MAX_LENGTH} caracteres.`}
                    value={values.message} error={errors.message}
                    onChange={form.onChange} onBlur={form.onBlur('message')} />

                <div className="flex flex-col gap-2">
                    <label htmlFor="contact-consent" className="flex items-start gap-3 text-sm leading-6 text-ink">
                        <input id="contact-consent" name="consent" type="checkbox" checked={values.consent} required
                            onChange={form.onChange} onBlur={form.onBlur('consent')}
                            aria-invalid={errors.consent ? true : undefined}
                            aria-describedby={errors.consent ? 'contact-consent-error' : undefined}
                            className="mt-1 size-4 shrink-0 accent-action" />
                        <span>
                            Acepto el tratamiento de mis datos para responder a esta consulta, según la{' '}
                            <Link to={ROUTES.privacy} className="font-medium text-action underline-offset-2 hover:underline">
                                información de privacidad
                            </Link>
                            . *
                        </span>
                    </label>
                    {errors.consent && (
                        <p id="contact-consent-error" className="text-xs font-medium text-error">
                            {errors.consent}
                        </p>
                    )}
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                    <Button type="submit" disabled={sending} className="w-full font-semibold sm:w-auto">
                        {sending ? 'Enviando…' : 'Enviar consulta'}
                    </Button>
                    <p className="text-xs text-ink-soft">Formulario de demostración: no se transmiten datos reales.</p>
                </div>
            </form>
        </section>
    )
}
