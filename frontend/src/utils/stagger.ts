import type { CSSProperties } from 'react'

/** Retraso escalonado para que las tarjetas de una lista aparezcan una tras otra (máx. 0,4 s). */
export function stagger(index: number, step = 70): CSSProperties {
    return { animationDelay: `${Math.min(index * step, 400)}ms` }
}
