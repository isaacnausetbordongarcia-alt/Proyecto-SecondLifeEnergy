import PageIntro from '../../../components/layout/PageIntro'
import ContactForm from '../components/ContactForm'
import FindAside from '../components/FindAside'

interface ContactPageProps {
    /** Navega a otra sección: 'catalogo', 'recursos', 'simuladores', 'foro'... */
    onNavigate: (target: string) => void
}

export default function ContactPage({ onNavigate }: ContactPageProps) {
    return (
        <main className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-12 lg:pb-24">
            <PageIntro
                title="Proyecto y contacto"
                description="¿Tienes una duda sobre el proyecto o sus contenidos? Escríbenos desde el formulario."
            />
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-8">
                <ContactForm onPrivacy={() => onNavigate('privacidad')} />
                <FindAside onNavigate={onNavigate} />
            </div>
        </main>
    )
}
