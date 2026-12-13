import { useEffect, useState } from 'react'
import Icon from '../../../components/ui/Icon'
import { useMaterialRequest } from '../hooks/useMaterialRequest'
import { plural } from '../../../utils/text'

export const REQUEST_PANEL_ID = 'mi-solicitud'

/**
 * Barra fija inferior (solo móvil) con el resumen de "Mi solicitud".
 * Da respuesta inmediata al añadir un material, porque en móvil el panel queda al final de la página.
 * Se oculta cuando el panel ya está en pantalla (o se ha pasado), para no taparlo.
 */
export default function MobileRequestBar() {
    const { lines, units } = useMaterialRequest()
    const [panelReached, setPanelReached] = useState(false)

    // Observamos el panel: sincronizar con el scroll del navegador es justo el uso de un efecto.
    useEffect(() => {
        const panel = document.getElementById(REQUEST_PANEL_ID)
        if (!panel) return
        const observer = new IntersectionObserver(([entry]) => {
            setPanelReached(entry.isIntersecting || entry.boundingClientRect.top < 0)
        })
        observer.observe(panel)
        return () => observer.disconnect()
    }, [])

    if (lines.length === 0 || panelReached) return null

    function goToPanel() {
        const panel = document.getElementById(REQUEST_PANEL_ID)
        panel?.scrollIntoView({ block: 'start' })
        panel?.querySelector('h2')?.focus({ preventScroll: true })
    }

    return (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 px-5 py-3 shadow-[0_-4px_16px_rgba(38,54,84,0.08)] backdrop-blur lg:hidden">
            <button
                type="button"
                onClick={goToPanel}
                className="flex h-12 w-full items-center gap-3 rounded-lg bg-action px-4 text-left text-white hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
            >
                <Icon name="clipboard" size={20} />
                <span className="flex flex-1 flex-col leading-tight">
                    <span className="text-sm font-semibold">Mi solicitud</span>
                    <span className="text-xs opacity-90" aria-live="polite">
                        {plural(lines.length, 'material', 'materiales')} · {plural(units, 'unidad', 'unidades')}
                    </span>
                </span>
                <span className="text-sm font-medium">
                    Ver <span aria-hidden="true">↓</span>
                </span>
            </button>
        </div>
    )
}
