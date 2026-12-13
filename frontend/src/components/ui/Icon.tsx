import type { SVGProps } from 'react'

// Iconos de trazo (24x24) usados en el diseño de Figma.
// Se dibujan con `currentColor`, así que toman el color del texto del contenedor.
const PATHS = {
    box: 'M21 8 12 3 3 8v8l9 5 9-5V8ZM3 8l9 5 9-5M12 13v8',
    book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Zm0 16a2 2 0 0 1 2-2h13',
    cpu: 'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4',
    chat: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.4A8 8 0 1 1 21 12Z',
    info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-5v-5m0-3h.01',
    shield: 'M12 3 4 6v6c0 5 3.4 8.3 8 9 4.6-.7 8-4 8-9V6l-8-3Zm-3 9 2 2 4-4',
    sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0-14v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
    circuit: 'M4 12h4l2-5 4 10 2-5h4',
    gauge: 'M4 18a8 8 0 1 1 16 0M12 18l4-6',
    clipboard: 'M9 4h6v3H9zM7 5H5v16h14V5h-2M9 12h6M9 16h4',
    chevron: 'm6 9 6 6 6-6',
    plus: 'M12 5v14M5 12h14',
    minus: 'M5 12h14',
    file: 'M14 3H6v18h12V7l-4-4Zm0 0v4h4M9 13h6M9 17h6',
    play: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-2-12 5 3-5 3V9Z',
    check: 'M9 11l3 3 8-8M20 12v7H4V5h11',
    external: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
    close: 'M6 6l12 12M18 6 6 18',
    menu: 'M4 7h16M4 12h16M4 17h16',
    target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-4a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0-4a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z',
    tick: 'M5 12.5 10 17.5 19.5 7',
    arrow: 'M5 12h14M13 6l6 6-6 6',
    download: 'M12 4v11m-5-5 5 5 5-5M5 20h14',
    alert: 'M12 4 2.5 20h19L12 4Zm0 6v4m0 3h.01',
    battery: 'M3 7h15v10H3zM21 10v4M7 10v4M11 10v4',
    plug: 'M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0V8Zm6 9v4',
    wrench: 'M14.7 6.3a4 4 0 0 0 5 5L13 18a2.1 2.1 0 0 1-3-3l6.7-6.7a4 4 0 0 1-2-2ZM6 18l-2 2',
    mail: 'M3 6h18v12H3V6Zm0 0 9 7 9-7',
    search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 5 5',
    refresh: 'M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4',
    copy: 'M9 9h11v11H9V9Zm-4 6H4V4h11v1',
    trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
    clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13v4l3 2',
    logout: 'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10',
    users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 10a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7M22 21a7 7 0 0 0-4-6.3',
    lock: 'M6 11h12v10H6V11Zm2 0V8a4 4 0 0 1 8 0v3m-4 4v2',
    thermometer: 'M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0Zm2 3v-6',
    bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3Z',
} as const

export type IconName = keyof typeof PATHS

interface IconProps extends SVGProps<SVGSVGElement> {
    name: IconName
    size?: number
}

export default function Icon({ name, size = 24, strokeWidth = 1.6, ...props }: IconProps) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
            {...props}
        >
            <path d={PATHS[name]} />
        </svg>
    )
}
