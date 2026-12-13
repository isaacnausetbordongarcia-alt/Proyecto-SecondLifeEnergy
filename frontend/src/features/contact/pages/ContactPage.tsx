import PageHeader from '../../../components/ui/PageHeader'
import RelatedLinks from '../../../components/ui/RelatedLinks'
import { ROUTES } from '../../../config/routes'
import ContactForm from '../components/ContactForm'
import { FIND_LINKS } from '../data/contact'

/** Página Proyecto y contacto: formulario de consulta y accesos rápidos al resto de secciones. */
export default function ContactPage() {
    return (
        <div className="flex flex-col gap-8">
            <PageHeader
                title="Proyecto y contacto"
                icon="clipboard"
                tone="slate"
                description="¿Tiene alguna duda sobre el proyecto o sus contenidos? Escríbanos desde el formulario."
                breadcrumb={[{ label: 'Inicio', to: ROUTES.home }, { label: 'Proyecto y contacto' }]}
            />

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-8">
                <ContactForm />
                <aside aria-labelledby="find-title" className="flex flex-col gap-4 self-start rounded-lg border border-line bg-surface p-5 lg:sticky lg:top-6 lg:p-6">
                    <h2 id="find-title" className="font-display text-xl leading-7 font-semibold text-ink">
                        Qué puede encontrar
                    </h2>
                    <RelatedLinks links={FIND_LINKS} />
                </aside>
            </div>
        </div>
    )
}
