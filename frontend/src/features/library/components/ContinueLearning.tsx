import DetailSection from '../../../components/ui/DetailSection'
import RelatedLinks from '../../../components/ui/RelatedLinks'
import type { RelatedLink } from '../../../types/links'

export default function ContinueLearning({ links }: { links: RelatedLink[] }) {
    return (
        <DetailSection icon="arrow" title="Continuar aprendiendo">
            <RelatedLinks links={links} />
        </DetailSection>
    )
}
