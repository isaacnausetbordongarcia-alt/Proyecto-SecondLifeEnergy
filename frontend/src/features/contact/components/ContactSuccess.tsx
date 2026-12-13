import { useEffect, useRef } from 'react'
import Button from '../../../components/ui/Button'
import Icon from '../../../components/ui/Icon'

/** Confirmación tras "enviar" la consulta. Recibe el foco para que el lector de pantalla la anuncie. */
export default function ContactSuccess({ onReset }: { onReset: () => void }) {
    const headingRef = useRef<HTMLHeadingElement>(null)
    useEffect(() => {
        headingRef.current?.focus()
    }, [])

    return (
        <section role="status" className="flex flex-col items-start gap-5 rounded-lg border border-line bg-surface p-5 lg:p-8">
            <div className="flex w-full gap-3 rounded-lg bg-success-soft p-5 text-brand-green-strong">
                <Icon name="tick" size={24} className="shrink-0" />
                <div className="flex flex-col gap-1">
                    <h2 ref={headingRef} tabIndex={-1} className="font-display text-xl leading-7 font-semibold outline-none">
                        Consulta preparada
                    </h2>
                    <p className="text-sm leading-6 text-ink">
                        Gracias por escribirnos. Al tratarse de un formulario de demostración, no se ha transmitido ningún dato real.
                    </p>
                </div>
            </div>
            <Button variant="secondary" onClick={onReset}>
                Enviar otra consulta
            </Button>
        </section>
    )
}
