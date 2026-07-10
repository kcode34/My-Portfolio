import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../../lib/auth'

const navItems = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/profile', label: 'Profile', end: false },
  { to: '/admin/projects', label: 'Projects', end: false },
  { to: '/admin/experience', label: 'Experience', end: false },
  { to: '/admin/achievements', label: 'Achievements', end: false },
]

export function AdminLayout() {
  const { signOut } = useAuth()

  return (
    <div className="flex min-h-svh flex-col">
      <header className="border-b border-graphite/15 bg-ink text-canvas">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex flex-wrap items-center gap-4">
            <span className="mono text-xs uppercase tracking-wide text-plane">§Admin</span>
            <nav className="mono flex flex-wrap items-center gap-4 text-xs">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `outline-none transition-colors focus-visible:ring-2 focus-visible:ring-plane ${
                      isActive ? 'text-amber' : 'text-canvas/70 hover:text-canvas'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/" className="mono text-xs text-canvas/70 hover:text-canvas">
              View site
            </Link>
            <button
              type="button"
              onClick={() => signOut()}
              className="mono rounded border border-canvas/30 px-3 py-1 text-xs text-canvas outline-none hover:bg-canvas/10 focus-visible:ring-2 focus-visible:ring-plane"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">
        <Outlet />
      </main>
    </div>
  )
}
