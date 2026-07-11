import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'

const navItems = [
  { href: '#about', label: 'About' },
  { href: '#skills', label: 'Skills' },
  { href: '#projects', label: 'Projects' },
  { href: '#experience', label: 'Experience' },
  { href: '#achievements', label: 'Achievements' },
  { href: '#contact', label: 'Contact' },
]

export function Nav() {
  const [hoveredHref, setHoveredHref] = useState<string | null>(null)
  const location = useLocation()
  const onHome = location.pathname === '/'

  return (
    <header className="sticky top-0 z-20 border-b border-graphite/15 bg-canvas">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <Link to="/" className="font-display text-sm font-semibold text-ink">
          Judah Cagasan
        </Link>
        {onHome && (
          <ul
            className="mono flex items-center gap-1 text-xs"
            onMouseLeave={() => setHoveredHref(null)}
          >
            {navItems.map((item) => (
              <li key={item.href} className="relative">
                <a
                  href={item.href}
                  onMouseEnter={() => setHoveredHref(item.href)}
                  onFocus={() => setHoveredHref(item.href)}
                  onBlur={() => setHoveredHref(null)}
                  className="relative block rounded px-3 py-2 text-graphite outline-none transition-colors hover:text-ink focus-visible:text-ink focus-visible:ring-2 focus-visible:ring-plane"
                >
                  {item.label}
                  {hoveredHref === item.href && (
                    <motion.span
                      layoutId="nav-trace"
                      className="absolute inset-x-2 -bottom-px h-px bg-amber"
                      transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                    />
                  )}
                </a>
              </li>
            ))}
          </ul>
        )}
      </nav>
    </header>
  )
}
