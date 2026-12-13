import { ROUTES } from '../../../config/routes'
import type { RelatedLink } from '../../../types/links'

export const CONTACT_REASONS = [
    'Duda sobre el proyecto',
    'Duda sobre los contenidos',
    'Acceso por invitación',
    'Colaboración o propuesta',
    'Otro motivo',
]

export const MESSAGE_MAX_LENGTH = 1000

/** Accesos rápidos de "Qué puede encontrar". */
export const FIND_LINKS: RelatedLink[] = [
    { label: 'Materiales y fichas', section: 'Catálogo', to: ROUTES.catalog },
    { label: 'Guías y actividades', section: 'Biblioteca de recursos', to: ROUTES.resources },
    { label: 'Herramientas externas', section: 'Simuladores', to: ROUTES.simulators },
    { label: 'Preguntas de lectura pública', section: 'Foro', to: ROUTES.forum },
]
