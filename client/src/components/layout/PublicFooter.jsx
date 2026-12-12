import { Globe, Mail, MapPin, MessageCircle, Share2 } from 'lucide-react'
import BrandLogo from './BrandLogo.jsx'

const CURRENT_YEAR = new Date().getFullYear()

const FOOTER_LINKS = [
  { label: 'About', path: '/about' },
  { label: 'Contact', path: '/contact' },
  { label: 'Privacy Policy', path: '/privacy' },
  { label: 'Terms', path: '/terms' },
]

const DISCOVER_LINKS = [
  { label: 'Browse Food', path: '/browse' },
  { label: 'Donate Food', path: '/donor/donate' },
  { label: 'Find Food', path: '/receiver/discover' },
  { label: 'Sign Up', path: '/register' },
]

const SOCIAL_LINKS = [
  { label: 'Website', href: 'https://sharebite.org', icon: Globe },
  { label: 'Community', href: 'https://instagram.com', icon: MessageCircle },
  { label: 'Social', href: 'https://x.com', icon: Share2 },
  { label: 'Email', href: 'mailto:hello@sharebite.org', icon: Mail },
]

/**
 * Clean, modern marketplace footer for ShareBite public pages.
 */
export default function PublicFooter({ onNavigate }) {
  const handleLinkClick = (event, path) => {
    if (onNavigate) {
      event.preventDefault()
      onNavigate(path)
    }
  }

  return (
    <footer className="border-t border-brand-border bg-brand-cream text-brand-text">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3 sm:col-span-2 lg:col-span-1">
            <BrandLogo
              showTagline
              onClick={onNavigate ? (path) => onNavigate(path) : undefined}
            />
            <p className="text-sm leading-6 text-brand-muted">
              A community food rescue marketplace connecting surplus meals and fresh food with neighbors and local organizations.
            </p>
            <div className="flex items-center gap-2 pt-1">
              {SOCIAL_LINKS.map((item) => {
                const Icon = item.icon
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    target={item.href.startsWith('http') ? '_blank' : undefined}
                    rel={item.href.startsWith('http') ? 'noreferrer' : undefined}
                    aria-label={item.label}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-brand-border bg-brand-surface text-brand-muted transition-colors hover:border-brand-secondary hover:bg-brand-light hover:text-brand-primary"
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </a>
                )
              })}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-text">
              Explore
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm">
              {DISCOVER_LINKS.map((item) => (
                <li key={item.path}>
                  <a
                    href={item.path}
                    onClick={(event) => handleLinkClick(event, item.path)}
                    className="text-brand-muted transition-colors hover:text-brand-primary"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-text">
              Company &amp; Legal
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm">
              {FOOTER_LINKS.map((item) => (
                <li key={item.path}>
                  <a
                    href={item.path}
                    onClick={(event) => handleLinkClick(event, item.path)}
                    className="text-brand-muted transition-colors hover:text-brand-primary"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-text">
              Support
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-brand-muted">
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-brand-primary shrink-0" aria-hidden="true" />
                <span>hello@sharebite.org</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-brand-primary shrink-0" aria-hidden="true" />
                <span>Local pickup across neighborhoods</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-brand-border pt-6 text-xs text-brand-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {CURRENT_YEAR} ShareBite. All rights reserved.</p>
          <p>Connect. Share. Nourish.</p>
        </div>
      </div>
    </footer>
  )
}
