import type { ReactNode } from 'react'
import type { ContactLink, ContactLinkType } from '../types/profile'
import { ContactForm } from './ContactForm'
import { EmailIcon, GitHubIcon, LinkedInIcon } from './SocialIcons'

const iconByType: Record<ContactLinkType, (className: string) => ReactNode> = {
  email: (className) => <EmailIcon className={className} />,
  linkedin: (className) => <LinkedInIcon className={className} />,
  github: (className) => <GitHubIcon className={className} />,
}

function resolveHref(link: ContactLink) {
  if (link.type === 'email' && !link.url.startsWith('mailto:')) {
    return `mailto:${link.url}`
  }
  return link.url
}

export function ContactSection({ links }: { links: ContactLink[] }) {
  return (
    <section id="contact" className="border-t border-graphite/15 bg-ink px-6 py-16 text-canvas">
      <div className="mx-auto grid max-w-5xl gap-10 sm:grid-cols-2">
        <div>
          <p className="mono text-xs uppercase tracking-wide text-plane">
            §06 · Get in touch
          </p>
          <h2 className="font-display mt-2 text-2xl font-semibold sm:text-3xl">
            Contact
          </h2>
          <div className="mt-6 flex gap-3">
            {links.map((link) =>
              link.isPending ? (
                <span
                  key={link.type}
                  title={`${link.label}: pending`}
                  aria-label={`${link.label}: pending`}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-canvas/15 text-canvas/30"
                >
                  {iconByType[link.type]('h-5 w-5')}
                </span>
              ) : (
                <a
                  key={link.type}
                  href={resolveHref(link)}
                  {...(link.type === 'email' ? {} : { target: '_blank', rel: 'noreferrer' })}
                  aria-label={link.label}
                  title={link.label}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-canvas/20 text-canvas outline-none transition-all duration-200 hover:-translate-y-1 hover:border-signal hover:text-signal focus-visible:ring-2 focus-visible:ring-plane"
                >
                  {iconByType[link.type]('h-5 w-5')}
                </a>
              ),
            )}
          </div>
        </div>
        <div className="rounded-xl border border-canvas/20 bg-canvas p-5 text-ink shadow-[4px_4px_0_rgba(0,0,0,0.2)]">
          <ContactForm />
        </div>
      </div>
    </section>
  )
}
