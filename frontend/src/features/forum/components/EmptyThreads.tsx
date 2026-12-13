import Icon from '../../../components/ui/Icon'

interface EmptyThreadsProps {
    title?: string
    message?: string
    action?: { label: string; onClick: () => void }
}

export default function EmptyThreads({
    title = 'No hay conversaciones para mostrar',
    message = 'Explora las categorías o utiliza la búsqueda para encontrar un tema. Inicia sesión con tu cuenta invitada para abrir un hilo.',
    action,
}: EmptyThreadsProps) {
    return (
        <div className="flex flex-col items-center rounded-xl bg-sle-base px-4 py-8 text-center sm:px-6 sm:py-11">
            <span className="flex size-14 items-center justify-center rounded-xl border border-sle-border bg-sle-surface text-sle-text">
                <Icon name="message" className="size-6" />
            </span>
            <h3 className="mt-6 font-display text-2xl font-semibold leading-8 text-sle-text">{title}</h3>
            <p className="mt-2 max-w-[520px] text-base text-sle-text-secondary">{message}</p>
            {action && (
                <button type="button" onClick={action.onClick} className="mt-4 text-sm font-medium text-sle-blue-strong underline underline-offset-4">
                    {action.label}
                </button>
            )}
        </div>
    )
}
