import Icon from './Icon'

interface InfoBannerProps {
    title: string
    children: string
}

export default function InfoBanner({ title, children }: InfoBannerProps) {
    return (
        <div role="note" className="flex gap-3 rounded-xl bg-sle-info-bg px-5 py-4">
            <Icon name="info" className="mt-0.5 size-5 shrink-0 text-sle-text" />
            <div>
                <p className="text-sm font-medium text-sle-info-title">{title}</p>
                <p className="mt-1 text-base text-sle-info-text">{children}</p>
            </div>
        </div>
    )
}
