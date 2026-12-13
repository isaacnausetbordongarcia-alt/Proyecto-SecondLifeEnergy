import { FIND_LINKS } from '../data/contact'

export default function FindAside({ onNavigate }: { onNavigate: (target: string) => void }) {
    return (
        <aside aria-labelledby="find-title"
            className="self-start rounded-xl border border-sle-border-subtle bg-sle-surface p-5 shadow-[0_2px_8px_rgba(38,54,84,0.08)] sm:p-7 lg:sticky lg:top-6">
            <h2 id="find-title" className="font-display text-2xl font-semibold leading-8 text-sle-text">Qué puedes encontrar</h2>
            <ul className="mt-4 flex flex-col gap-3">
                {FIND_LINKS.map(link => (
                    <li key={link.target}>
                        <button type="button" onClick={() => onNavigate(link.target)} className="group text-left">
                            <span className="text-sm font-medium text-sle-blue-strong group-hover:underline">{link.label}</span>{' '}
                            <span className="text-base text-sle-text-secondary">→ {link.destination}</span>
                        </button>
                    </li>
                ))}
            </ul>
        </aside>
    )
}
