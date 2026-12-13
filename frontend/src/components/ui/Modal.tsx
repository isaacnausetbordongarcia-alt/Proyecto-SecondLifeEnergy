import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react'

interface ModalProps {
    /** id del título del contenido (para que el lector de pantalla anuncie la ventana). */
    labelledBy: string
    /** Ancho en escritorio: md (fichas sencillas) o lg (contenido en varias columnas). */
    size?: 'md' | 'lg'
    onClose: () => void
    children: ReactNode
}

const WIDTHS = { md: 'lg:max-w-2xl', lg: 'lg:max-w-5xl' }

/**
 * Ventana emergente sobre la página, con el elemento nativo <dialog>.
 * El navegador ya se encarga de: mantener el foco dentro, cerrar con Escape y dejar inerte el fondo.
 * - Móvil: hoja que sube desde abajo.
 * - Escritorio (lg): ventana centrada.
 * Se cierra con Escape, pulsando fuera o con el botón de cerrar del contenido.
 * Al abrirse pone el foco en el elemento con `data-autofocus`; al cerrarse lo devuelve a donde estaba.
 */
export default function Modal({ labelledBy, size = 'md', onClose, children }: ModalProps) {
    const dialogRef = useRef<HTMLDialogElement>(null)

    // Sincroniza con el navegador: abrir el <dialog>, bloquear el scroll de la página y gestionar el foco.
    useEffect(() => {
        const dialog = dialogRef.current
        if (!dialog) return
        const previousFocus = document.activeElement as HTMLElement | null
        const previousOverflow = document.body.style.overflow

        if (!dialog.open) dialog.showModal()
        dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus()
        document.body.style.overflow = 'hidden'

        return () => {
            // Primero cerramos: mientras el <dialog> está abierto el resto de la página es inerte
            // y no se le puede devolver el foco.
            dialog.close()
            document.body.style.overflow = previousOverflow
            if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true })
        }
    }, [])

    // Clic en el fondo oscuro: el destino del clic es el propio <dialog>, no su contenido.
    function handleClick(event: MouseEvent<HTMLDialogElement>) {
        if (event.target === event.currentTarget) onClose()
    }

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={labelledBy}
            onCancel={event => {
                event.preventDefault() // Escape: cerramos nosotros para actualizar la URL
                onClose()
            }}
            onClick={handleClick}
            className={`fixed inset-x-0 top-auto bottom-0 m-0 max-h-[90dvh] w-full max-w-full overflow-y-auto overscroll-contain rounded-t-2xl bg-surface p-0 text-ink shadow-xl transition duration-200 backdrop:bg-ink/50 starting:translate-y-10 starting:opacity-0 lg:inset-0 lg:m-auto lg:max-h-[85vh] lg:rounded-2xl ${WIDTHS[size]}`}
        >
            {children}
        </dialog>
    )
}
