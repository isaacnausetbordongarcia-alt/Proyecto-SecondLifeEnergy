import { SelectField, TextAreaField, TextField } from '../../../components/ui/Field'
import { CONTACT_REASONS, MESSAGE_MAX_LENGTH } from '../data/contact'
import { useContactForm } from '../hooks/useContactForm'
import ContactSuccess from './ContactSuccess'

interface ContactFormProps {
    onPrivacy: () => void
}

export default function ContactForm({ onPrivacy }: ContactFormProps) {
    const form = useContactForm()
    const { values, errors, status } = form
    const sending = status === 'sending'

    if (status === 'sent') return <ContactSuccess onReset={form.reset} />

    return (
        <section aria-labelledby="contact-form-title" className="rounded-xl border border-sle-border-subtle bg-sle-surface p-5 sm:p-7 lg:p-9">
            <h2 id="contact-form-title" className="font-display text-2xl font-semibold leading-8 text-sle-text">Formulario de contacto</h2>
            <p className="mt-2 text-base text-sle-text-secondary">
                Usa este formulario para plantear una duda sobre el espacio. Los campos con * son obligatorios.
            </p>

            <form onSubmit={form.onSubmit} noValidate className="mt-6 flex flex-col gap-5">
                <div className="grid gap-5 sm:grid-cols-2">
                    <TextField id="contact-name" name="name" label="Nombre" required autoComplete="name"
                        hint="Cómo dirigirnos a ti" value={values.name} error={errors.name}
                        onChange={form.onChange} onBlur={form.onBlur('name')} />
                    <TextField id="contact-email" name="email" type="email" label="Correo electrónico" required
                        autoComplete="email" inputMode="email" hint="Para responder a tu consulta"
                        value={values.email} error={errors.email}
                        onChange={form.onChange} onBlur={form.onBlur('email')} />
                </div>

                <SelectField id="contact-reason" name="reason" label="Motivo de consulta" value={values.reason} onChange={form.onChange}>
                    <option value="">Selecciona un motivo</option>
                    {CONTACT_REASONS.map(reason => <option key={reason} value={reason}>{reason}</option>)}
                </SelectField>

                <TextAreaField id="contact-message" name="message" label="Mensaje" required rows={5}
                    maxLength={MESSAGE_MAX_LENGTH} hint="No incluyas contraseñas ni información sensible."
                    value={values.message} error={errors.message}
                    onChange={form.onChange} onBlur={form.onBlur('message')} />

                <div>
                    <label htmlFor="contact-consent" className="flex items-start gap-3 text-base text-sle-text">
                        <input id="contact-consent" name="consent" type="checkbox" checked={values.consent}
                            onChange={form.onChange} onBlur={form.onBlur('consent')} required
                            aria-invalid={errors.consent ? true : undefined}
                            aria-describedby={errors.consent ? 'contact-consent-error' : undefined}
                            className="mt-1 size-5 shrink-0 accent-sle-blue-strong" />
                        <span>Acepto el tratamiento de mis datos para responder a esta consulta. *</span>
                    </label>
                    {errors.consent && <p id="contact-consent-error" className="mt-2 text-xs font-medium text-sle-error">{errors.consent}</p>}
                </div>

                <button type="button" onClick={onPrivacy}
                    className="w-fit text-sm font-medium text-sle-blue-strong hover:underline">
                    Consultar información de privacidad
                </button>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                    <button type="submit" disabled={sending}
                        className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-sle-blue-strong px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-sle-navy disabled:opacity-60 sm:w-auto">
                        {sending ? 'Enviando…' : 'Enviar consulta'}
                    </button>
                    <p className="text-xs text-sle-text-secondary">Formulario de demostración: no se transmiten datos reales.</p>
                </div>
            </form>
        </section>
    )
}
