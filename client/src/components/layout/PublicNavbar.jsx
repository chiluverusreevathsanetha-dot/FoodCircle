import { useState } from 'react'
import { Menu } from 'lucide-react'
import { Button } from '../common'
import BrandLogo from './BrandLogo.jsx'
import MobileNavigation from './MobileNavigation.jsx'
import { isNavItemActive, PUBLIC_NAV_LINKS } from './navConfig.js'

/**
 * Community-focused sticky top navigation bar matching the warm cream and green theme.
 */
export default function PublicNavbar({
  currentPath = '/',
  onNavigate,
  links = PUBLIC_NAV_LINKS,
  loginPath = '/login',
  getStartedPath = '/register',
}) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLinkClick = (event, path, item) => {
    if (onNavigate) {
      event.preventDefault()
      onNavigate(path, item)
    }
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-brand-border/80 bg-brand-cream/95 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <BrandLogo onClick={onNavigate ? (path) => onNavigate(path) : undefined} />

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7"
          >
            {links.map((item) => {
              const active =
                !item.path.includes('#') && isNavItemActive(item.path, currentPath)
              return (
                <a
                  key={item.key || item.path}
                  href={item.path}
                  onClick={(event) => handleLinkClick(event, item.path, item)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative py-1.5 text-sm font-semibold transition-colors ${
                    active
                      ? 'text-brand-forest after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-brand-primary'
                      : 'text-brand-muted hover:text-brand-forest'
                  }`}
                >
                  {item.label}
                </a>
              )
            })}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <a
              href={loginPath}
              onClick={(event) => handleLinkClick(event, loginPath)}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-brand-forest transition-colors hover:bg-brand-sage/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary"
            >
              Login
            </a>
            <Button
              variant="primary"
              size="md"
              onClick={() => onNavigate?.(getStartedPath)}
            >
              Sign Up
            </Button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            className="inline-flex items-center justify-center rounded-full border border-brand-border bg-white p-2.5 text-brand-forest hover:bg-brand-sage md:hidden cursor-pointer"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      <MobileNavigation
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        mode="public"
        links={links}
        currentPath={currentPath}
        onNavigate={onNavigate}
        footerActions={
          <div className="space-y-2.5">
            <Button
              variant="outline"
              fullWidth
              onClick={() => {
                onNavigate?.(loginPath)
                setMobileOpen(false)
              }}
            >
              Login
            </Button>
            <Button
              variant="primary"
              fullWidth
              onClick={() => {
                onNavigate?.(getStartedPath)
                setMobileOpen(false)
              }}
            >
              Sign Up
            </Button>
          </div>
        }
      />
    </>
  )
}
