import { useSyncExternalStore } from 'react'
import { MAX_QUANTITY, type CatalogItem, type RequestLine } from '../types/catalog'

// La solicitud se guarda en localStorage para conservarla al recargar (HU-04).
// Es un pequeño "store" fuera de React para que cualquier componente vea los mismos datos.
const KEY = 'second-life-energy-request'
const EMPTY: RequestLine[] = []
const listeners = new Set<() => void>()

/** Descarta líneas mal formadas (localStorage editado a mano, versiones antiguas…). */
function isLine(value: unknown): value is RequestLine {
    const line = value as RequestLine
    return (
        typeof line === 'object' && line !== null &&
        typeof line.itemId === 'number' && typeof line.name === 'string' &&
        (line.kind === 'kit' || line.kind === 'component') &&
        Number.isInteger(line.quantity) && line.quantity >= 1 && line.quantity <= MAX_QUANTITY[line.kind]
    )
}

function read(): RequestLine[] {
    try {
        const value = JSON.parse(localStorage.getItem(KEY) ?? '[]')
        return Array.isArray(value) ? value.filter(isLine) : EMPTY
    } catch {
        return EMPTY
    }
}

let lines = read()

const notify = () => listeners.forEach(listener => listener())

function write(next: RequestLine[]) {
    lines = next
    try {
        localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
        // Almacenamiento lleno o bloqueado: la solicitud sigue funcionando en esta pestaña.
    }
    notify()
}

// Si la solicitud cambia en otra pestaña, la recargamos aquí.
window.addEventListener('storage', event => {
    if (event.key !== KEY && event.key !== null) return
    lines = read()
    notify()
})

function subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
}

const clamp = (line: RequestLine, quantity: number) => Math.min(Math.max(quantity, 1), MAX_QUANTITY[line.kind])

export const requestActions = {
    add(item: CatalogItem) {
        if (item.availability === 'out') return
        const existing = lines.find(line => line.itemId === item.id)
        if (existing) return requestActions.setQuantity(item.id, existing.quantity + 1)
        write([...lines, { itemId: item.id, name: item.name, kind: item.kind, quantity: 1 }])
    },
    setQuantity(itemId: number, quantity: number) {
        write(lines.map(line => (line.itemId === itemId ? { ...line, quantity: clamp(line, quantity) } : line)))
    },
    remove(itemId: number) {
        write(lines.filter(line => line.itemId !== itemId))
    },
    clear() {
        write([])
    },
}

/** Líneas de la solicitud + acciones para modificarla. */
export function useMaterialRequest() {
    const current = useSyncExternalStore(subscribe, () => lines)
    const units = current.reduce((total, line) => total + line.quantity, 0)
    return { lines: current, units, ...requestActions }
}
