interface SectionHeaderProps {
  index: string
  label: string
  title: string
}

export function SectionHeader({ index, label, title }: SectionHeaderProps) {
  return (
    <div className="mb-8 flex items-baseline gap-3">
      <span className="mono text-xs text-plane">§{index}</span>
      <div>
        <p className="mono text-xs uppercase tracking-wide text-graphite">
          {label}
        </p>
        <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
          {title}
        </h2>
      </div>
    </div>
  )
}
