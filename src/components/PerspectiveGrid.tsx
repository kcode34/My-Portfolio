export function PerspectiveGrid({ hasPhoto = false }: { hasPhoto?: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {hasPhoto && (
        <div
          className="absolute right-0 top-0 h-[72%] w-[58%]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(91,100,114,0.16) 0 1px, transparent 1px 42px), repeating-linear-gradient(90deg, rgba(91,100,114,0.16) 0 1px, transparent 1px 42px)',
            maskImage: 'linear-gradient(to right, transparent 0%, black 38%)',
            WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 38%)',
          }}
        />
      )}
      <div style={{ perspective: '700px', perspectiveOrigin: '50% 100%' }} className="absolute inset-0">
        <div
          className="absolute inset-x-[-60%] bottom-0"
          style={{
            height: '260%',
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(91,100,114,0.4) 0 1px, transparent 1px 42px), repeating-linear-gradient(90deg, rgba(91,100,114,0.4) 0 1px, transparent 1px 42px)',
            transform: 'rotateX(72deg)',
            transformOrigin: 'bottom center',
            maskImage: 'linear-gradient(to top, black 0%, black 20%, transparent 65%)',
            WebkitMaskImage: 'linear-gradient(to top, black 0%, black 20%, transparent 65%)',
          }}
        />
      </div>
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 70% 55% at 50% 25%, var(--color-canvas) 0%, transparent 70%)',
        }}
      />
    </div>
  )
}
