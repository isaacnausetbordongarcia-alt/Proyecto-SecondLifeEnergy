/** Mensaje cuando una búsqueda no devuelve resultados. */
export default function EmptyState({ children }: { children: string }) {
    return (
        <p className="rounded-xl border border-dashed border-line bg-surface p-8 text-center text-ink-soft">{children}</p>
    )
}
