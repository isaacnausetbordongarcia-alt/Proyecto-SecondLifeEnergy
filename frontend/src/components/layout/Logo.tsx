import { Link } from 'react-router-dom'
import { BRAND_NAME, BRAND_TAGLINE } from '../../config/brand'
import { ROUTES } from '../../config/routes'

/** Logotipo + nombre + lema. Enlaza a Inicio. Más compacto en móvil. */
export default function Logo() {
    return (
        <Link
            to={ROUTES.home}
            className="flex items-center gap-3 rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-action"
        >
            <img src="/logo.png" alt="" width={130} height={216} className="h-10 w-auto xl:h-14" />
            <span className="flex flex-col xl:gap-1">
                <span className="font-display text-base font-bold text-ink xl:text-lg">{BRAND_NAME}</span>
                <span className="text-[10px] text-brand-green-strong xl:text-xs xl:leading-4">{BRAND_TAGLINE}</span>
            </span>
        </Link>
    )
}
