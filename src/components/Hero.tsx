import type { ProfileData } from '../types/profile'
import { BlueprintGrid } from './BlueprintGrid'

export function Hero({ profile }: { profile: ProfileData }) {
  return (
    <section className="relative overflow-hidden border-b border-graphite/15 px-6 py-24">
      <BlueprintGrid />
      <div className="relative mx-auto max-w-3xl text-center">
        <p className="mono text-xs uppercase tracking-wide text-plane">
          {profile.title}
        </p>
        <h1 className="font-display mt-3 text-4xl font-semibold text-ink sm:text-5xl">
          {profile.name}
        </h1>
        <p className="mt-4 text-graphite">{profile.bio}</p>
        {profile.resumeUrl ? (
          <a
            href={profile.resumeUrl}
            className="mono mt-6 inline-flex items-center gap-2 rounded-lg border border-graphite/25 bg-canvas px-4 py-2 text-sm text-ink shadow-[3px_3px_0_rgba(19,27,46,0.08)] transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plane"
          >
            Download resume
          </a>
        ) : (
          <p className="mono mt-6 text-xs text-graphite/70">
            Resume PDF pending upload
          </p>
        )}
      </div>
    </section>
  )
}
