import { ROUTES } from '../../../config/routes'
import type { CatalogItem } from '../types/catalog'

// Materiales de demostración (los del diseño de Figma).
// Se usan cuando la API no está disponible o el visitante no ha iniciado sesión.
export const DEMO_CATALOG: CatalogItem[] = [
    {
        id: 1,
        code: 'SLE-01',
        family: 'SOLAR',
        kind: 'kit',
        kindLabel: 'Kit educativo',
        name: 'Kit de energía solar',
        description: 'Panel solar, conectores y guía de montaje para experimentar con un circuito de baja tensión.',
        meta: 'Incluye guía · Montaje con supervisión',
        availability: 'available',
        detail: {
            summary: 'Permite reconocer los elementos de un circuito solar y entender cómo se genera y utiliza la energía.',
            contents: ['Panel de práctica', 'Conectores y cableado', 'Guía de montaje educativo'],
            safety: 'Consulte la guía de seguridad y trabaje con supervisión docente.',
            related: [
                { label: 'Guía de montaje', section: 'Biblioteca de recursos', to: `${ROUTES.resources}?recurso=1` },
                { label: 'Ejercicio: circuito solar', section: 'Biblioteca de recursos', to: `${ROUTES.resources}?recurso=4` },
            ],
        },
    },
    {
        id: 2,
        code: 'SLE-02',
        family: 'MEDICIÓN',
        kind: 'component',
        kindLabel: 'Componente',
        name: 'Módulo de medición',
        description: 'Permite observar la tensión y la corriente de los montajes y comparar los resultados de cada práctica.',
        meta: 'Medición eléctrica · Uso en laboratorio',
        availability: 'available',
    },
    {
        id: 3,
        code: 'SLE-03',
        family: 'CONEXIÓN',
        kind: 'component',
        kindLabel: 'Accesorios',
        name: 'Conectores y cableado',
        description: 'Conexiones entre el panel y los componentes del circuito educativo.',
        meta: 'Conexión de circuitos · Uso con supervisión',
        availability: 'available',
    },
    {
        id: 4,
        code: 'SLE-04',
        family: 'MONTAJE',
        kind: 'kit',
        kindLabel: 'Kit educativo',
        name: 'Kit de circuito básico',
        description: 'Para explorar conexiones en serie y en paralelo con una base de montaje y componentes reutilizables.',
        meta: 'Prácticas de electricidad · Nivel inicial',
        availability: 'available',
    },
]
