import { Leaf, Mail, Sparkles } from 'lucide-react'
import BrandLogo from './BrandLogo.jsx'

const QUICK_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'About Us', path: '/about' },
  { label: 'How It Works', path: '/#how-it-works' },
  { label: 'Find Food', path: '/receiver/discover' },
  { label: 'Donate Food', path: '/donor/donate' },
]

const COMMUNITY_LINKS = [
  { label: 'Food Donors', path: '/register?role=donor' },
  { label: 'Food Receivers', path: '/register?role=receiver' },
  { label: 'Community Guidelines', path: '/terms' },
  { label: 'Contact Us', path: '/contact' },
]

const LEGAL_LINKS = [
  { label: 'Privacy Policy', path: '/privacy' },
  { label: 'Terms & Conditions', path: '/terms' },
]

const SOCIAL_ITEMS = [
  {
    label: 'Instagram',
    href: 'https://www.instagram.com',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    ),
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect width="4" height="12" x="2" y="9" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    ),
  },
  {
    label: 'Facebook',
    href: 'https://www.facebook.com',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    ),
  },
]

/**
 * Forest-green community-focused footer for ShareBite public pages.
 */
export default function PublicFooter({ onNavigate }) {
  const handleLinkClick = (event, path) => {
    if (onNavigate) {
      event.preventDefault()
      onNavigate(path)
    }
  }

  const linkClass =
    'inline-flex items-center rounded-md text-sm text-brand-sage/90 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-brand-forest'

  return (
    <footer className="relative overflow-hidden bg-brand-forest text-brand-cream">
      {/* Subtle leaf-inspired decorative elements */}
      <svg
        viewBox="0 0 140 140"
        className="pointer-events-none absolute -top-6 -right-6 h-36 w-36 text-brand-secondary/12"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M22 118C28 64 62 28 118 22C112 78 76 112 22 118Z"
          fill="currentColor"
        />
        <path
          d="M22 118C54 86 84 56 118 22"
          stroke="#E8F5D9"
          strokeOpacity="0.22"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>

      <svg
        viewBox="0 0 110 110"
        className="pointer-events-none absolute bottom-10 -left-5 h-28 w-28 text-brand-sage/10"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M18 92C22 52 50 22 92 18C88 60 58 88 18 92Z"
          fill="currentColor"
        />
      </svg>

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Column 1 — Brand */}
          <div className="space-y-4 lg:col-span-4">
            <BrandLogo
              theme="dark"
              onClick={onNavigate ? (path) => onNavigate(path) : undefined}
            />

            <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-yellow">
              <Leaf className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Rescue Food. Connect Communities. Reduce Waste.</span>
            </p>

            <p className="max-w-xs text-sm leading-6 text-brand-sage/85">
              Together, we can make surplus food meaningful.
            </p>
          </div>

          {/* Column 2 — Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5">
              {QUICK_LINKS.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.path}
                    onClick={(event) => handleLinkClick(event, item.path)}
                    className={linkClass}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3 — For The Community */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              For The Community
            </h3>
            <ul className="mt-4 space-y-2.5">
              {COMMUNITY_LINKS.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.path}
                    onClick={(event) => handleLinkClick(event, item.path)}
                    className={linkClass}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4 — Contact */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Contact
            </h3>

            <div className="rounded-2xl border border-white/15 bg-white/8 p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-yellow">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Email (Placeholder)</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/12 px-2 py-0.5 text-[10px] font-semibold text-brand-sage">
                  <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                  TBD
                </span>
              </div>
              <p className="text-xs leading-5 text-brand-sage/90">
                contact@sharebite.example
              </p>
              <p className="text-[11px] text-brand-sage/70">
                Placeholder until official email is finalized.
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-brand-sage/80">
                Connect with us
              </p>
              <div className="mt-2.5 flex items-center gap-2.5">
                {SOCIAL_ITEMS.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${item.label} (social link)`}
                    title={item.label}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-brand-cream transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-sage hover:bg-brand-sage hover:text-brand-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-brand-forest"
                  >
                    {item.icon}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-10 flex flex-col gap-3 border-t border-white/15 pt-6 text-xs text-brand-sage/85 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 ShareBite. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            {LEGAL_LINKS.map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(event) => handleLinkClick(event, item.path)}
                className="rounded-md text-brand-sage/90 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-brand-forest"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
