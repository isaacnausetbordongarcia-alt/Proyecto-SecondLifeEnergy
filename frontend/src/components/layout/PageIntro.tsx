interface PageIntroProps {
    title: string
    description: string
}

export default function PageIntro({ title, description }: PageIntroProps) {
    return (
        <section className="pt-11 pb-12">
            <nav aria-label="Ruta de navegación" className="mb-2 flex gap-2 text-sm font-medium text-sle-text">
                <span>Inicio</span>
                <span aria-hidden="true">/</span>
                <span aria-current="page">{title}</span>
            </nav>
            <h1 className="font-display text-5xl font-semibold leading-[56px] text-sle-text">{title}</h1>
            <p className="mt-2 max-w-[760px] text-base text-sle-text-secondary">{description}</p>
        </section>
    )
}
