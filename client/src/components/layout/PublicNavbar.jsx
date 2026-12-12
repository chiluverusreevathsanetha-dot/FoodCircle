import { useState } from 'react'
import { ArrowRight, Menu } from 'lucide-react'
import { Button } from '../common'
import BrandLogo from './BrandLogo.jsx'
import MobileNavigation from './MobileNavigation.jsx'
import { isNavItemActive, PUBLIC_NAV_LINKS } from './navConfig.js'

/**
 * Responsive top navigation bar for public ShareBite pages.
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
      <header className="sticky top-0 z-40 border-b border-brand-border bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <BrandLogo onClick={onNavigate ? (path) => onNavigate(path) : undefined} />

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1"
          >
            {links.map((item) => {
              const active = isNavItemActive(item.path, currentPath)
              return (
                <a
                  key={item.key || item.path}
                  href={item.path}
                  onClick={(event) => handleLinkClick(event, item.path, item)}
                  aria-current={active ? 'page' : undefined}
                  className={`rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-brand-light text-brand-primary'
                      : 'text-brand-text hover:bg-brand-surface hover:text-brand-primary'
                  }`}
                >
                  {item.label}
                </a>
              )
            })}
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            <a
              href={loginPath}
              onClick={(event) => handleLinkClick(event, loginPath)}
              className="rounded-xl px-3.5 py-2 text-sm font-medium text-brand-text transition-colors hover:bg-brand-surface hover:text-brand-primary"
            >
              Login
            </a>
            <Button
              variant="primary"
              size="md"
              rightIcon={<ArrowRight className="h-4 w-4" />}
              onClick={() => onNavigate?.(getStartedPath)}
            >
              Get Started
            </Button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            className="inline-flex items-center justify-center rounded-xl border border-brand-border p-2 text-brand-text hover:bg-brand-surface md:hidden cursor-pointer"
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
          <div className="space-y-2">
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
              rightIcon={<ArrowRight className="h-4 w-4" />}
              onClick={() => {
                onNavigate?.(getStartedPath)
                setMobileOpen(false)
              }}
            >
              Get Started
            </Button>
          </div>
        }
      />
    </>
  )
}
