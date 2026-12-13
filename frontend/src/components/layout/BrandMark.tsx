export default function BrandMark({ inverted = false }: { inverted?: boolean }) {
    return (
        <div className="flex items-center gap-3">
            <span className={`flex items-center justify-center ${inverted ? 'size-11 rounded-xl bg-sle-surface' : 'h-10'}`}>
                <img src="/logo.png" alt="" className={inverted ? 'h-8 w-auto' : 'h-10 w-auto'} />
            </span>
            <span className="leading-tight">
                <span className={`block font-display text-base font-bold ${inverted ? 'text-white' : 'text-sle-text'}`}>
                    Second Life Energy
                </span>
                <span className={`block text-xs ${inverted ? 'text-sle-green' : 'text-sle-green-strong'}`}>
                    Aprender. Reutilizar. Transformar.
                </span>
            </span>
        </div>
    )
}
