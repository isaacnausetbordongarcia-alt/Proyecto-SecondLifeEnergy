import { ROUTES } from '../../../config/routes'
import type { LibraryResource } from '../types/library'

const DEMO_PDF = '/recursos/guia-demostracion.pdf'

// Recursos de demostración (los del diseño de Figma).
// Se usan cuando la API no está disponible o el visitante no ha iniciado sesión.
export const DEMO_LIBRARY: LibraryResource[] = [
    {
        id: 1,
        format: 'guide',
        title: 'Montaje de un circuito solar',
        summary: 'Reconocimiento de los elementos y secuencia de montaje.',
        meta: 'Relacionado: Kit de energía solar',
        relatedMaterial: 'Kit de energía solar',
        url: DEMO_PDF,
        isDemoFile: true,
        detail: {
            kicker: 'GUÍA DE MONTAJE',
            previewTitle: 'Circuito solar',
            steps: ['Reconocer materiales', 'Revisar conexiones', 'Observar y anotar'],
            objective:
                'Identificar los elementos de un circuito solar sencillo y preparar el montaje con supervisión docente.',
            body:
                'La guía organiza la práctica en tres momentos: reconocer materiales, revisar conexiones y observar el funcionamiento.',
            related: [
                { label: 'Kit de energía solar', section: 'Catálogo', to: ROUTES.catalog },
                { label: 'Circuito solar', section: 'Simuladores', to: ROUTES.simulators },
                { label: 'Preguntas sobre montaje', section: 'Foro', to: ROUTES.forum },
            ],
        },
    },
    {
        id: 2,
        format: 'pdf',
        title: 'Segunda vida de las baterías',
        summary: 'Documento de apoyo sobre reutilización y precauciones.',
        meta: 'Reutilización · Seguridad y cuidados',
        url: DEMO_PDF,
        isDemoFile: true,
    },
    {
        id: 3,
        format: 'video',
        title: 'Medir tensión y corriente',
        summary: 'Demostración orientativa del uso de instrumentos de medida.',
        meta: 'Relacionado: Módulo de medición',
        relatedMaterial: 'Módulo de medición',
    },
    {
        id: 4,
        format: 'exercise',
        title: 'Exploración de un circuito solar',
        summary: 'Comparación de conexiones y registro de lo que ocurre en el circuito.',
        meta: 'Práctica: CircuitJS1 (Falstad)',
        relatedMaterial: 'Kit de circuito básico',
    },
    {
        id: 5,
        format: 'quiz',
        title: 'Comprobación de lo aprendido',
        summary: 'Preguntas de repaso sobre circuitos, energía y seguridad.',
        meta: 'Autoevaluación · Electricidad básica',
    },
    {
        id: 6,
        format: 'link',
        title: 'Referencia de simulación',
        summary: 'Herramientas y documentación fuera del sitio.',
        meta: 'Wokwi · Se abre en otra pestaña',
        url: 'https://wokwi.com/',
    },
]
