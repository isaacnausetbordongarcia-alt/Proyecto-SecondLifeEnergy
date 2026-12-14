import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react'

interface ModalProps {
    /** Id of the content's title, so screen readers announce the dialog. */
    labelledBy: string
    size?: 'md' | 'lg'
    onClose: () => void
    children: ReactNode
}

const WIDTHS = { md: 'lg:max-w-2xl', lg: 'lg:max-w-5xl' }

/**
 * Native <dialog>: the browser traps focus, closes on Escape and makes the background inert. Focuses
 * `[data-autofocus]` on open and restores focus on close.
 */
export default function Modal({ labelledBy, size = 'md', onClose, children }: ModalProps) {
    const dialogRef = useRef<HTMLDialogElement>(null)

    useEffect(() => {
        const dialog = dialogRef.current
        if (!dialog) return
        const previousFocus = document.activeElement as HTMLElement | null
        const previousOverflow = document.body.style.overflow

        if (!dialog.open) dialog.showModal()
        dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus()
        document.body.style.overflow = 'hidden'

        return () => {
            // Close first: while the dialog is open the rest of the page is inert and cannot receive focus.
            dialog.close()
            document.body.style.overflow = previousOverflow
            if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true })
        }
    }, [])

    // A click on the backdrop targets the <dialog> itself, not its content.
    function handleClick(event: MouseEvent<HTMLDialogElement>) {
        if (event.target === event.currentTarget) onClose()
    }

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={labelledBy}
            onCancel={event => {
                event.preventDefault() // Handle Escape ourselves so the URL is updated
                onClose()
            }}
            onClick={handleClick}
            className={`fixed inset-x-0 top-auto bottom-0 m-0 max-h-[90dvh] w-full max-w-full overflow-y-auto overscroll-contain rounded-t-2xl bg-surface p-0 text-ink shadow-xl transition duration-200 backdrop:bg-ink/50 starting:translate-y-10 starting:opacity-0 lg:inset-0 lg:m-auto lg:max-h-[85vh] lg:rounded-2xl ${WIDTHS[size]}`}
        >
            {children}
        </dialog>
    )
}
