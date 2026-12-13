import { useState } from 'react'
import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import Icon from '../../../components/ui/Icon'
import Notice from '../../../components/ui/Notice'
import { useMaterialRequest } from '../hooks/useMaterialRequest'
import { plural } from '../../../utils/text'
import { REQUEST_PANEL_ID } from './MobileRequestBar'
import RequestLineItem from './RequestLineItem'


/** Panel lateral "Mi solicitud" (HU-04): lista, cantidades, resumen y simulación. */
export default function RequestPanel() {
    const { lines, units, setQuantity, remove, clear } = useMaterialRequest()
    // Guardamos la referencia junto con las líneas que se simularon. Cada cambio en la solicitud crea
    // un array nuevo, así que si se añade, se cambia o se quita algo la referencia deja de valer sola.
    const [simulation, setSimulation] = useState<{ reference: string; lines: typeof lines } | null>(null)
    const reference = simulation?.lines === lines ? simulation.reference : null
    const empty = lines.length === 0

    function simulate() {
        // Referencia claramente ficticia: no se envía nada a ningún servidor.
        setSimulation({ reference: `DEMO-${Math.floor(1000 + Math.random() * 9000)}`, lines })
    }

    return (
        <aside id={REQUEST_PANEL_ID} aria-labelledby="request-title" className="flex scroll-mt-4 flex-col gap-5 rounded-xl border border-line bg-success-soft p-5 lg:gap-4 lg:bg-surface lg:p-6">
            <div className="flex items-center gap-3">
                <Icon name="clipboard" className="text-action" />
                <h2 id="request-title" tabIndex={-1} className="outline-none font-display text-3xl leading-8 font-semibold text-ink lg:text-2xl lg:leading-7">Mi solicitud</h2>
            </div>
            <div><Badge tone="neutral">Borrador</Badge></div>

            <p className="text-xs leading-5 text-ink-soft lg:text-sm">
                {empty
                    ? 'Todavía no ha añadido materiales. Puede añadirlos desde las tarjetas o desde la ficha de cada material.'
                    : 'Revise los materiales antes de confirmar. Puede cambiar las cantidades o quitar elementos.'}
            </p>

            {!empty && (
                <>
                    <ul className="flex flex-col gap-3">
                        {lines.map(line => (
                            <RequestLineItem
                                key={line.itemId}
                                line={line}
                                onQuantityChange={quantity => setQuantity(line.itemId, quantity)}
                                onRemove={() => remove(line.itemId)}
                            />
                        ))}
                    </ul>
                    <p className="text-xs leading-5 text-ink lg:text-sm" aria-live="polite">
                        Resumen: {plural(lines.length, 'material', 'materiales')} · {plural(units, 'unidad', 'unidades')}
                    </p>
                </>
            )}

            <hr className="border-line" />
            <p className="text-xs leading-5 text-ink lg:text-sm lg:text-ink-soft">Solicitud de demostración</p>

            <Button className="w-full font-semibold" disabled={empty} onClick={simulate}>
                Simular solicitud
            </Button>

            {reference ? (
                <Notice tone="success" title={`Solicitud simulada · ${reference}`}>
                    Confirmación ficticia: no genera pedidos, reservas ni envíos reales.
                </Notice>
            ) : (
                <Notice tone="success" title="Siguiente paso">
                    Confirmación ficticia: no genera pedidos, reservas ni envíos reales.
                </Notice>
            )}

            <p className="text-xs text-ink-soft">Revise las cantidades antes de enviar su solicitud.</p>

            {!empty && (
                <button
                    type="button"
                    onClick={clear}
                    className="self-start text-sm text-action hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
                >
                    Vaciar solicitud
                </button>
            )}

            {/* En móvil este aviso aparece arriba de la página */}
            <div className="hidden lg:block">
                <Notice title="Materiales para su próximo proyecto">
                    Seleccione materiales para una solicitud simulada. No se realiza compra, cobro ni envío.
                </Notice>
            </div>
        </aside>
    )
}
