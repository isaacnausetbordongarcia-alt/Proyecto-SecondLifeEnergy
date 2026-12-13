import type { Simulator } from '../types/simulator'

export const SIMULATORS: Simulator[] = [
    {
        id: 'circuitjs1',
        name: 'CircuitJS1 (Falstad)',
        flowCaption: 'Generación / Circuito / Medida',
        steps: [
            { label: 'Generación', icon: 'sun', tone: 'green' },
            { label: 'Circuito', icon: 'circuit-board', tone: 'blue' },
            { label: 'Medida', icon: 'gauge', tone: 'green' },
        ],
        description: 'Explora conexiones eléctricas y observa el comportamiento de un circuito en el navegador.',
        host: 'falstad.com/circuit/',
        url: 'https://falstad.com/circuit/',
        cta: 'Abrir CircuitJS1 (Falstad)',
        practice: {
            title: 'Circuito solar sencillo',
            link: 'Ejercicio «Explora un circuito solar» → Biblioteca',
            target: 'recursos',
        },
    },
    {
        id: 'wokwi',
        name: 'Wokwi',
        flowCaption: 'Entrada / Control / Salida',
        steps: [
            { label: 'Entrada', icon: 'thermometer', tone: 'green' },
            { label: 'Control', icon: 'cpu', tone: 'blue' },
            { label: 'Salida', icon: 'lightbulb', tone: 'green' },
        ],
        description: 'Experimenta con circuitos y proyectos de electrónica en un entorno de simulación externo.',
        host: 'wokwi.com',
        url: 'https://wokwi.com/',
        cta: 'Abrir Wokwi',
        practice: {
            title: 'Lectura de un sensor',
            link: 'Recurso «Referencia de simulación» → Biblioteca',
            target: 'recursos',
        },
    },
]

export const PROCESS_STEPS = [
    { number: '01', title: 'Preparar', text: 'Consulta el recurso relacionado e identifica qué quieres observar.', tone: 'green' },
    { number: '02', title: 'Experimentar', text: 'Abre la herramienta externa, monta un ejemplo y compara cambios.', tone: 'blue' },
    { number: '03', title: 'Compartir', text: 'Vuelve a la biblioteca o lee preguntas del foro sobre la práctica.', tone: 'navy' },
] as const
