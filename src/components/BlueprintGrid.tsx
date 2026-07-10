export function BlueprintGrid({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 ${className}`}
      style={{
        backgroundImage:
          'repeating-linear-gradient(0deg, transparent, transparent 39px, rgba(62,146,204,0.08) 40px), repeating-linear-gradient(90deg, transparent, transparent 39px, rgba(62,146,204,0.08) 40px)',
      }}
    />
  )
}
