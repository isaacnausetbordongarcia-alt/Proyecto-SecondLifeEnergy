import Card from '../../../components/ui/Card'
import StepList from '../../../components/ui/StepList'
import LearningFlowDiagram from './LearningFlowDiagram'

const STEPS = [
    'Explorar un kit o componente',
    'Consultar sus recursos relacionados',
    'Practicar y compartir preguntas',
]

export default function LearningPathCard() {
    return (
        <Card className="flex flex-col gap-5">
            <LearningFlowDiagram />

            <h2 className="font-display text-2xl leading-7 font-semibold text-ink">Recorrido de aprendizaje</h2>

            <StepList steps={STEPS} />

            <p className="text-xs leading-5 text-ink-soft">Relacione materiales, recursos y práctica en su proyecto.</p>
        </Card>
    )
}
