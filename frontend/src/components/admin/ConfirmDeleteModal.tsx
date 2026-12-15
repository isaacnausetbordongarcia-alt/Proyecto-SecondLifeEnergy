import { useState } from 'react'
import Button from '../ui/Button'
import Modal from '../ui/Modal'
import Notice from '../ui/Notice'
import { errorMessage } from '../../utils/apiError'

interface ConfirmDeleteModalProps {
    target: string
    warning?: string
    onConfirm: () => Promise<void>
    onClose: () => void
}

export default function ConfirmDeleteModal({ target, warning, onConfirm, onClose }: ConfirmDeleteModalProps) {
    const [deleting, setDeleting] = useState(false)
    const [error, setError] = useState('')

    async function confirm() {
        if (deleting) return
        setError('')
        setDeleting(true)
        try {
            await onConfirm()
        } catch (cause) {
            setError(errorMessage(cause, 'No se ha podido eliminar el registro.'))
            setDeleting(false)
        }
    }

    return (
        <Modal labelledBy="confirm-delete-title" onClose={onClose}>
            <div className="flex flex-col gap-4 px-5 py-5 lg:px-6">
                <h2 id="confirm-delete-title" tabIndex={-1} data-autofocus className="font-display text-xl font-semibold text-ink outline-none">
                    ¿Eliminar {target}?
                </h2>
                <p className="text-sm leading-6 text-ink-soft">
                    Esta acción no se puede deshacer.{warning ? ` ${warning}` : ''}
                </p>
                {error && <Notice tone="error" title="No se ha podido eliminar">{error}</Notice>}
                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <Button variant="secondary" onClick={onClose} disabled={deleting}>Cancelar</Button>
                    <Button variant="danger" onClick={() => void confirm()} disabled={deleting} className="font-semibold">
                        {deleting ? 'Eliminando…' : 'Eliminar'}
                    </Button>
                </div>
            </div>
        </Modal>
    )
}
