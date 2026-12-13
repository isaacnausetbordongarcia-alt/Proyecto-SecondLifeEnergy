import DetailSection from '../../../components/ui/DetailSection'
import RelatedLinks from '../../../components/ui/RelatedLinks'
import type { RelatedLink } from '../../../types/links'

/** Bloque "Continuar aprendiendo" con enlaces a catálogo, simuladores y foro. */
export default function ContinueLearning({ links }: { links: RelatedLink[] }) {
    return (
        <DetailSection icon="arrow" title="Continuar aprendiendo">
            <RelatedLinks links={links} />
        </DetailSection>
    )
}
