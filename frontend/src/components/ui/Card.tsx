import type { HTMLAttributes } from 'react'

type CardTone = 'default' | 'info' | 'success'

const tones: Record<CardTone, string> = {
    default: 'bg-surface border border-line',
    info: 'bg-info-soft',
    success: 'bg-success-soft',
}

interface CardProps extends HTMLAttributes<HTMLDivElement> {
    tone?: CardTone
    padding?: string
}

export default function Card({ tone = 'default', padding = 'p-5 lg:p-6', className = '', ...props }: CardProps) {
    return <div className={`rounded-lg ${padding} ${tones[tone]} ${className}`.trim()} {...props} />
}
