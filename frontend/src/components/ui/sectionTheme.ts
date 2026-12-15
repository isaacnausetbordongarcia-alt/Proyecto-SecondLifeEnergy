/** Color theme of each site section, shared by the menu, home cards and page headers. */
export type SectionTone = 'green' | 'blue' | 'amber' | 'navy' | 'slate'

interface SectionTheme {
    panel: string
    bar: string
    icon: string
    soft: string
    nav: string
    text: string
}

export const SECTION_THEME: Record<SectionTone, SectionTheme> = {
    green: {
        panel: 'bg-success-soft border-brand-green/40',
        bar: 'bg-brand-green-strong',
        icon: 'bg-brand-green-strong text-white',
        soft: 'bg-success-soft text-brand-green-strong',
        nav: 'border-brand-green-strong text-brand-green-strong',
        text: 'text-brand-green-strong',
    },
    blue: {
        panel: 'bg-info-soft border-brand-blue/40',
        bar: 'bg-action',
        icon: 'bg-action text-white',
        soft: 'bg-info-soft text-action',
        nav: 'border-action text-action',
        text: 'text-action',
    },
    amber: {
        panel: 'bg-sle-warning-bg border-[#e0a526]/50',
        bar: 'bg-[#c98a00]',
        icon: 'bg-[#9a6500] text-white',
        soft: 'bg-sle-warning-bg text-[#8a5a00]',
        nav: 'border-[#c98a00] text-[#8a5a00]',
        text: 'text-[#8a5a00]',
    },
    navy: {
        panel: 'bg-[#e6eaf1] border-ink/25',
        bar: 'bg-ink',
        icon: 'bg-ink text-white',
        soft: 'bg-[#e6eaf1] text-ink',
        nav: 'border-ink text-ink font-semibold',
        text: 'text-ink',
    },
    slate: {
        panel: 'bg-[#eceff3] border-ink-soft/30',
        bar: 'bg-ink-soft',
        icon: 'bg-ink-soft text-white',
        soft: 'bg-[#eceff3] text-ink-soft',
        nav: 'border-ink-soft text-ink',
        text: 'text-ink-soft',
    },
}
