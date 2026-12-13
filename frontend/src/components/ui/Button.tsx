import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react'
import { Link, type LinkProps } from 'react-router-dom'

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'light' | 'outlineLight'

// Estilos compartidos por <Button> y <ButtonLink> (Figma: componente "Botón").
const base =
    'inline-flex h-11 items-center justify-center gap-2 rounded-lg px-6 text-sm font-medium leading-5 transition-colors ' +
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action disabled:opacity-60'

const variants: Record<ButtonVariant, string> = {
    primary: 'bg-action text-white hover:bg-action-hover',
    secondary: 'border border-action bg-surface text-action hover:bg-info-soft',
    danger: 'bg-red-600 text-white hover:bg-red-700',
    // Para fondos oscuros (portada, acceso)
    light: 'bg-white text-ink hover:bg-info-soft',
    outlineLight: 'border border-white/60 text-white hover:bg-white/10',
}

function buttonClasses(variant: ButtonVariant = 'primary', className = '') {
    return `${base} ${variants[variant]} ${className}`.trim()
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant
}

/** Botón para acciones (enviar, abrir, cerrar…). */
export default function Button({ variant = 'primary', className = '', type = 'button', ...props }: ButtonProps) {
    return <button type={type} className={buttonClasses(variant, className)} {...props} />
}

interface ButtonLinkProps extends LinkProps {
    variant?: ButtonVariant
}

/** Enlace con aspecto de botón, para navegar a otra página. */
export function ButtonLink({ variant = 'primary', className = '', ...props }: ButtonLinkProps) {
    return <Link className={buttonClasses(variant, className)} {...props} />
}

interface ButtonAnchorProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
    href: string
    variant?: ButtonVariant
    /** Abre en otra pestaña con rel="noopener noreferrer". */
    external?: boolean
}

/** Enlace <a> con aspecto de botón: archivos (PDF) o sitios externos. */
export function ButtonAnchor({ variant = 'primary', className = '', external = false, ...props }: ButtonAnchorProps) {
    const externalProps = external ? { target: '_blank', rel: 'noopener noreferrer' } : {}
    return <a className={buttonClasses(variant, className)} {...externalProps} {...props} />
}
