import { HeartHandshake, Mail, MapPin } from 'lucide-react'
import BrandLogo from './BrandLogo.jsx'
import { PUBLIC_NAV_LINKS } from './navConfig.js'

const CURRENT_YEAR = new Date().getFullYear()

const PLATFORM_LINKS = [
  { label: 'For Food Donors', path: '/register?role=donor' },
  { label: 'For NGOs & Receivers', path: '/register?role=receiver' },
  { label: 'How Matching Works', path: '/how-it-works' },
]

/**
 * Responsive footer for ShareBite public pages.
 */
export default function PublicFooter({ onNavigate }) {
  const handleLinkClick = (event, path) => {
    if (onNavigate) {
      event.preventDefault()
      onNavigate(path)
    }
  }

  return (
    <footer className="border-t border-brand-border bg-white text-brand-text">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3 sm:col-span-2 lg:col-span-1">
            <BrandLogo
              showTagline
              onClick={onNavigate ? (path) => onNavigate(path) : undefined}
            />
            <p className="text-sm leading-6 text-brand-muted">
              Bridging the gap between surplus edible food and communities in need through location-based matching and verified handovers.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-text">
              Explore
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm">
              {PUBLIC_NAV_LINKS.map((item) => (
                <li key={item.key}>
                  <a
                    href={item.path}
                    onClick={(event) => handleLinkClick(event, item.path)}
                    className="text-brand-muted transition-colors hover:text-brand-primary"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="/login"
                  onClick={(event) => handleLinkClick(event, '/login')}
                  className="text-brand-muted transition-colors hover:text-brand-primary"
                >
                  Login
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-text">
              Platform
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm">
              {PLATFORM_LINKS.map((item) => (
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
              Community Support
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-brand-muted">
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-brand-primary shrink-0" aria-hidden="true" />
                <span>support@sharebite.org</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-brand-primary shrink-0" aria-hidden="true" />
                <span>Location-based food rescue network</span>
              </li>
              <li className="flex items-center gap-2">
                <HeartHandshake className="h-4 w-4 text-brand-accent shrink-0" aria-hidden="true" />
                <span>Zero-waste community handovers</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-brand-border pt-6 text-xs text-brand-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {CURRENT_YEAR} ShareBite. All rights reserved.</p>
          <p>Rescue Food. Connect Communities. Reduce Waste.</p>
        </div>
      </div>
    </footer>
  )
}
