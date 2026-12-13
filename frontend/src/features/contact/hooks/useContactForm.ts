import { useState, type ChangeEvent, type FormEvent } from 'react'
import type { ContactErrors, ContactField, ContactValues, SubmitStatus } from '../types/contact'

const EMPTY: ContactValues = { name: '', email: '', reason: '', message: '', consent: false }
const FIELD_ORDER: ContactField[] = ['name', 'email', 'message', 'consent']
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validate(values: ContactValues): ContactErrors {
    const errors: ContactErrors = {}
    if (values.name.trim().length < 2) errors.name = 'Indique su nombre (mínimo 2 caracteres).'
    if (!values.email.trim()) errors.email = 'Indique su correo electrónico.'
    else if (!EMAIL_RE.test(values.email.trim())) errors.email = 'Revise el formato del correo, por ejemplo nombre@dominio.com.'
    if (values.message.trim().length < 10) errors.message = 'Describa su consulta con al menos 10 caracteres.'
    if (!values.consent) errors.consent = 'Debe aceptar el tratamiento de sus datos para enviar la consulta.'
    return errors
}

/** Estado y validación del formulario de contacto. Es de demostración: no envía datos a ningún servidor. */
export function useContactForm() {
    const [values, setValues] = useState<ContactValues>(EMPTY)
    const [touched, setTouched] = useState<Partial<Record<ContactField, boolean>>>({})
    const [submitted, setSubmitted] = useState(false)
    const [status, setStatus] = useState<SubmitStatus>('idle')

    const allErrors = validate(values)
    // Solo se muestran los errores de los campos ya visitados o tras intentar enviar.
    const errors: ContactErrors = {}
    for (const field of FIELD_ORDER) {
        if (allErrors[field] && (touched[field] || submitted)) errors[field] = allErrors[field]
    }

    function onChange(event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
        const { name, value, type } = event.target
        const next = type === 'checkbox' ? (event.target as HTMLInputElement).checked : value
        setValues(current => ({ ...current, [name]: next }))
    }

    const onBlur = (field: ContactField) => () => setTouched(current => ({ ...current, [field]: true }))

    async function onSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (status === 'sending') return
        setSubmitted(true)

        const firstInvalid = FIELD_ORDER.find(field => allErrors[field])
        if (firstInvalid) {
            document.getElementById(`contact-${firstInvalid}`)?.focus()
            return
        }

        setStatus('sending')
        // Formulario de demostración: no se transmiten datos reales.
        await new Promise(resolve => setTimeout(resolve, 700))
        setStatus('sent')
    }

    function reset() {
        setValues(EMPTY)
        setTouched({})
        setSubmitted(false)
        setStatus('idle')
    }

    return { values, errors, status, onChange, onBlur, onSubmit, reset }
}
