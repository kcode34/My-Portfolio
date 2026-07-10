import { Link } from 'react-router-dom'

const sections = [
  { to: '/admin/profile', label: 'Profile', description: 'Name, bio, education, resume, skills, contact links' },
  { to: '/admin/projects', label: 'Projects', description: 'Problem / Action / Solution, media, stats, tags' },
  { to: '/admin/experience', label: 'Experience', description: 'Work history and OJT entries' },
  { to: '/admin/achievements', label: 'Achievements', description: 'Awards and recognitions' },
]

export function AdminDashboard() {
  return (
    <div>
      <p className="mono text-xs uppercase tracking-wide text-plane">§Admin</p>
      <h1 className="font-display mt-2 text-2xl font-semibold text-ink">Dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {sections.map((section) => (
          <Link
            key={section.to}
            to={section.to}
            className="rounded-xl border border-graphite/15 bg-canvas p-5 shadow-[4px_4px_0_rgba(19,27,46,0.05)] outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-plane"
          >
            <p className="font-display text-lg font-semibold text-ink">{section.label}</p>
            <p className="mt-1 text-sm text-graphite">{section.description}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
