import { Link } from 'react-router-dom'

export function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-24 text-center">
      <p className="mono text-xs text-graphite">§404</p>
      <h1 className="font-display mt-2 text-2xl font-semibold text-ink">
        Page not found
      </h1>
      <Link
        to="/"
        className="mono mt-4 inline-block text-sm text-signal outline-none hover:underline focus-visible:ring-2 focus-visible:ring-plane"
      >
        ← Back home
      </Link>
    </div>
  )
}
