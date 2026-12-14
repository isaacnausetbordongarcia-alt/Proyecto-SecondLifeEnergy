import { Link } from 'react-router-dom'
import { ROUTES } from '../../config/routes'
import Icon from '../ui/Icon'

interface AccessDeniedProps {
    fallback?: { path: string; label: string }
}

export default function AccessDenied({ fallback }: AccessDeniedProps) {
    return (
        <section className="flex flex-col items-start gap-4 rounded-md border border-line bg-surface p-6 lg:p-8">
            <span className="flex size-12 items-center justify-center rounded-md bg-sle-warning-bg text-[#8a5a00]" aria-hidden="true">
                <Icon name="lock" size={24} />
            </span>
            <div className="flex flex-col gap-2">
                <p className="text-xs font-semibold tracking-[0.12em] text-ink-soft uppercase">Administración · Acceso restringido</p>
                <h1 className="font-display text-2xl font-semibold text-ink lg:text-3xl">No tiene permiso para ver esta sección</h1>
                <p className="max-w-2xl text-sm leading-6 text-ink-soft">
                    {fallback
                        ? 'Su rol no incluye esta sección. Si cree que debería tener acceso, contacte con la administración de la plataforma.'
                        : 'Su rol no incluye ninguna sección de administración. Si cree que debería tener acceso, contacte con la administración de la plataforma.'}
                </p>
            </div>
            {fallback ? (
                <Link to={`${ROUTES.admin}/${fallback.path}`} className="text-sm font-semibold text-action hover:underline">
                    Ir a {fallback.label}
                </Link>
            ) : (
                <Link to={ROUTES.home} className="text-sm font-semibold text-action hover:underline">
                    Volver a la web pública
                </Link>
            )}
        </section>
    )
}
