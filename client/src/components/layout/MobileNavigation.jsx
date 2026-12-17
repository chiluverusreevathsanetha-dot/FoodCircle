import { useEffect } from 'react'
import { LogOut, X } from 'lucide-react'
import { Badge, Button } from '../common'
import BrandLogo from './BrandLogo.jsx'
import { isNavItemActive, ROLE_LABELS } from './navConfig.js'

/**
 * Reusable mobile slide-over navigation drawer supporting both public and role-based dashboard menus.
 */
export default function MobileNavigation({
  isOpen,
  onClose,
  mode = 'public',
  links = [],
  currentPath = '/',
  onNavigate,
  role = 'donor',
  user = null,
  onLogout,
  footerActions = null,
}) {
  useEffect(() => {
    if (!isOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.()
      }
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleItemClick = (event, item) => {
    if (onNavigate) {
      event.preventDefault()
      onNavigate(item.path, item)
    }
    onClose?.()
  }

  return (
    <div
      className="fixed inset-0 z-50 lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation"
    >
      <div
        className="fixed inset-0 bg-gray-900/50 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-brand-border bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-brand-border px-4 py-3.5">
          <BrandLogo
            brandLabel={mode === 'dashboard' && role === 'admin' ? 'Admin' : ''}
            href={mode === 'dashboard' ? `/${role}/dashboard` : '/'}
            onClick={
              onNavigate
                ? (path) => {
                    onNavigate(path)
                    onClose?.()
                  }
                : undefined
            }
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-brand-muted hover:bg-brand-surface hover:text-brand-text cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {mode === 'dashboard' && user && (
          <div className="border-b border-brand-border bg-brand-surface/70 px-4 py-3.5">
            <p className="text-sm font-semibold text-brand-text truncate">
              {user.name || 'FoodCircle Member'}
            </p>
            {user.organization && (
              <p className="text-xs text-brand-muted truncate">
                {user.organization}
              </p>
            )}
            <Badge variant="primary" size="sm" className="mt-2">
              {ROLE_LABELS[role] || role}
            </Badge>
          </div>
        )}

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {links.map((item) => {
            const active = isNavItemActive(item.path, currentPath)
            const Icon = item.icon

            return (
              <a
                key={item.key || item.path}
                href={item.path}
                onClick={(event) => handleItemClick(event, item)}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-brand-light text-brand-primary'
                    : 'text-brand-text hover:bg-brand-surface'
                }`}
              >
                {Icon && (
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? 'text-brand-primary' : 'text-brand-muted'
                    }`}
                    aria-hidden="true"
                  />
                )}
                <span className="truncate">{item.label}</span>
              </a>
            )
          })}
        </nav>

        <div className="border-t border-brand-border p-4 space-y-2.5">
          {footerActions}

          {mode === 'public' && !footerActions && (
            <>
              <Button
                variant="outline"
                fullWidth
                onClick={() => {
                  onNavigate?.('/login')
                  onClose?.()
                }}
              >
                Login
              </Button>
              <Button
                variant="primary"
                fullWidth
                onClick={() => {
                  onNavigate?.('/register')
                  onClose?.()
                }}
              >
                Sign Up
              </Button>
            </>
          )}

          {mode === 'dashboard' && onLogout && (
            <Button
              variant="outline"
              fullWidth
              leftIcon={<LogOut className="h-4 w-4" />}
              onClick={() => {
                onClose?.()
                onLogout()
              }}
            >
              Logout
            </Button>
          )}
        </div>
      </aside>
    </div>
  )
}
