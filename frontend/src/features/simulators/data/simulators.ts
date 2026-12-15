import { ROUTES } from '../../../config/routes'
import type { RelatedLink } from '../../../types/links'
import type { ProcessStep, Simulator } from '../types/simulator'

export const SIMULATORS: Simulator[] = [
    {
        id: 'circuitjs1',
        name: 'CircuitJS1 (Falstad)',
        flowCaption: 'Generación / Circuito / Medida',
        steps: [
            { label: 'Generación', icon: 'sun', tone: 'green' },
            { label: 'Circuito', icon: 'circuit', tone: 'blue' },
            { label: 'Medida', icon: 'gauge', tone: 'green' },
        ],
        description: 'Permite explorar conexiones eléctricas y observar el comportamiento de un circuito en el navegador.',
        host: 'falstad.com/circuit',
        url: 'https://falstad.com/circuit/',
        cta: 'Abrir CircuitJS1',
        practice: {
            title: 'Circuito solar sencillo',
            label: 'Ejercicio: circuito solar',
            to: `${ROUTES.resources}?recurso=4`,
        },
    },
    {
        id: 'wokwi',
        name: 'Wokwi',
        flowCaption: 'Entrada / Control / Salida',
        steps: [
            { label: 'Entrada', icon: 'thermometer', tone: 'green' },
            { label: 'Control', icon: 'cpu', tone: 'blue' },
            { label: 'Salida', icon: 'bulb', tone: 'green' },
        ],
        description: 'Permite experimentar con circuitos y proyectos de electrónica en un entorno de simulación externo.',
        host: 'wokwi.com',
        url: 'https://wokwi.com/',
        cta: 'Abrir Wokwi',
        practice: {
            title: 'Lectura de un sensor',
            label: 'Recursos de simulación',
            to: ROUTES.resources,
        },
    },
]

export const PROCESS_STEPS: ProcessStep[] = [
    { title: 'Preparar', text: 'Consulte el recurso relacionado e identifique qué desea observar.', tone: 'green' },
    { title: 'Experimentar', text: 'Abra la herramienta externa, monte un ejemplo y compare los cambios.', tone: 'blue' },
    { title: 'Compartir', text: 'Vuelva a la biblioteca o consulte las preguntas del foro sobre la práctica.', tone: 'navy' },
]

export const SIMULATOR_LINKS: RelatedLink[] = [
    { label: 'Consultar todos los ejercicios', section: 'Biblioteca de recursos', to: ROUTES.resources },
    { label: 'Leer preguntas sobre circuitos', section: 'Foro', to: ROUTES.forum },
]
