import type { ContactLink } from '../types/profile'
import { ContactForm } from './ContactForm'

export function ContactSection({ links }: { links: ContactLink[] }) {
  return (
    <section id="contact" className="border-t border-graphite/15 bg-ink px-6 py-16 text-canvas">
      <div className="mx-auto grid max-w-5xl gap-10 sm:grid-cols-2">
        <div>
          <p className="mono text-xs uppercase tracking-wide text-plane">
            §05 · Get in touch
          </p>
          <h2 className="font-display mt-2 text-2xl font-semibold sm:text-3xl">
            Contact
          </h2>
          <ul className="mono mt-6 space-y-2 text-sm">
            {links.map((link) => (
              <li key={link.type}>
                {link.isPending ? (
                  <span className="text-canvas/50">{link.label}: pending</span>
                ) : (
                  <a
                    href={link.url}
                    className="text-signal outline-none hover:underline focus-visible:ring-2 focus-visible:ring-plane"
                  >
                    {link.label}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border border-canvas/20 bg-canvas p-5 text-ink shadow-[4px_4px_0_rgba(0,0,0,0.2)]">
          <ContactForm />
        </div>
      </div>
    </section>
  )
}
