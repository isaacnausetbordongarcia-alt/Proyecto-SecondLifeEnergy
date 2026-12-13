import { useEffect, useRef } from 'react'

export default function ContactSuccess({ onReset }: { onReset: () => void }) {
    const headingRef = useRef<HTMLHeadingElement>(null)
    useEffect(() => { headingRef.current?.focus() }, [])

    return (
        <section role="status" className="rounded-xl border border-sle-border-subtle bg-sle-surface p-5 sm:p-7 lg:p-9">
            <div className="rounded-xl bg-sle-success-bg p-5">
                <h2 ref={headingRef} tabIndex={-1} className="font-display text-2xl font-semibold leading-8 text-sle-green-strong outline-none">
                    Consulta preparada
                </h2>
                <p className="mt-2 text-base text-sle-text">
                    Gracias por escribirnos. Al ser un formulario de demostración, no se ha transmitido ningún dato real.
                </p>
            </div>
            <button type="button" onClick={onReset}
                className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg border border-sle-blue-strong bg-sle-surface px-4 py-3 text-sm font-medium text-sle-blue-strong hover:bg-sle-info-bg">
                Enviar otra consulta
            </button>
        </section>
    )
}
