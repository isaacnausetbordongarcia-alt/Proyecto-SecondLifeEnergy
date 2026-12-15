import type { CSSProperties } from 'react'

export function stagger(index: number, step = 70): CSSProperties {
    return { animationDelay: `${Math.min(index * step, 400)}ms` }
}
