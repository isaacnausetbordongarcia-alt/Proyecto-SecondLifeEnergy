import type { ReactNode } from 'react'
import Icon from './Icon'

/** Aviso de seguridad destacado en amarillo, para que no pase desapercibido. */
export default function SafetyNote({ children }: { children: ReactNode }) {
    return (
        <div className="flex gap-3 rounded-lg border border-[#f0d9a6] bg-sle-warning-bg p-4">
            <Icon name="shield" size={20} className="mt-0.5 shrink-0 text-[#8a5a00]" />
            <div className="flex flex-col gap-1">
                <p className="text-sm font-semibold text-ink">Antes de empezar</p>
                <p className="text-sm leading-5 text-ink-soft">{children}</p>
            </div>
        </div>
    )
}
