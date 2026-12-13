interface SimulatorLinksProps {
    onNavigate: (target: string) => void
}

const linkClass = 'text-left text-sm font-medium text-sle-blue-strong hover:underline'

export default function SimulatorLinks({ onNavigate }: SimulatorLinksProps) {
    return (
        <nav aria-label="Enlaces relacionados" className="flex flex-wrap gap-x-8 gap-y-2">
            <button type="button" className={linkClass} onClick={() => onNavigate('recursos')}>
                Consultar todos los ejercicios → Biblioteca de recursos
            </button>
            <button type="button" className={linkClass} onClick={() => onNavigate('foro')}>
                Leer preguntas de circuitos → Foro
            </button>
        </nav>
    )
}
