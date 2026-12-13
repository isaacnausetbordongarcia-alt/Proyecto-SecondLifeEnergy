import type { SVGProps } from 'react'

type IconName = 'info' | 'search' | 'chevron-down' | 'users' | 'message'

const paths: Record<IconName, React.ReactNode> = {
    info: <><circle cx="10" cy="10" r="8" /><path d="M10 9v5M10 6.5v.01" /></>,
    search: <><circle cx="7" cy="7" r="4.5" /><path d="m13.5 13.5-3.2-3.2" /></>,
    'chevron-down': <path d="m4 6 4 4 4-4" />,
    users: <><circle cx="8" cy="5.5" r="3" /><path d="M2.5 14c.4-2.6 2.5-4 5.5-4s5.1 1.4 5.5 4" /></>,
    message: <path d="M3 5.5A2.5 2.5 0 0 1 5.5 3h13A2.5 2.5 0 0 1 21 5.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4h-1A2.5 2.5 0 0 1 3 13.5z" />,
}

const viewBoxes: Record<IconName, string> = {
    info: '0 0 20 20', search: '0 0 16 16', 'chevron-down': '0 0 16 16', users: '0 0 16 16', message: '0 0 24 24',
}

interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
    name: IconName
}

export default function Icon({ name, className = 'size-4', ...props }: IconProps) {
    return (
        <svg viewBox={viewBoxes[name]} fill="none" stroke="currentColor" strokeWidth={name === 'message' ? 2 : 1.5}
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className} {...props}>
            {paths[name]}
        </svg>
    )
}
