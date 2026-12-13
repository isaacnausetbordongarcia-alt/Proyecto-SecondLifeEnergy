import { STATES, STATUS, type InvitationState } from '../utils/invitationStatus'

/** Resumen: cuántas invitaciones hay en cada estado. */
export default function InvitationStats({ counts }: { counts: Record<InvitationState, number> }) {
    return (
        <section aria-label="Resumen de invitaciones">
            <dl className="grid grid-cols-3 divide-x divide-line rounded-md border border-line bg-surface">
                {STATES.map(state => (
                    <div key={state} className="flex flex-col gap-1 px-4 py-4 lg:px-6">
                        <dt className="flex items-center gap-2 text-xs font-semibold tracking-wide text-ink-soft uppercase">
                            <span className={`size-2 rounded-full ${STATUS[state].dot}`} aria-hidden="true" />
                            {STATUS[state].plural}
                        </dt>
                        <dd className="font-display text-2xl font-semibold text-ink tabular-nums lg:text-3xl">{counts[state]}</dd>
                    </div>
                ))}
            </dl>
        </section>
    )
}
