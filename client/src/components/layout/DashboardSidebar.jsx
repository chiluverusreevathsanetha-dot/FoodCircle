import { LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { Badge } from '../common'
import BrandLogo from './BrandLogo.jsx'
import MobileNavigation from './MobileNavigation.jsx'
import { isNavItemActive, ROLE_LABELS, ROLE_NAV_ITEMS } from './navConfig.js'

/**
 * Single role-aware dashboard sidebar with desktop collapse and shared mobile drawer.
 */
export default function DashboardSidebar({
  role = 'donor',
  navItems = null,
  currentPath = '/',
  onNavigate,
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
  user = null,
  onLogout,
}) {
  const items = navItems || ROLE_NAV_ITEMS[role] || ROLE_NAV_ITEMS.donor
  const roleLabel = ROLE_LABELS[role] || role

  const handleLinkClick = (event, item) => {
    if (onNavigate) {
      event.preventDefault()
      onNavigate(item.path, item)
    }
  }

  return (
    <>
      <aside
        aria-label="Dashboard sidebar"
        className={`hidden lg:flex lg:flex-col lg:shrink-0 border-r border-brand-border bg-white transition-[width] duration-200 ${
          collapsed ? 'lg:w-20' : 'lg:w-64'
        }`}
      >
        <div
          className={`flex h-16 items-center border-b border-brand-border px-4 ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          <BrandLogo
            compact={collapsed}
            brandLabel={role === 'admin' ? 'Admin' : ''}
            href={`/${role}/dashboard`}
            onClick={onNavigate ? (path) => onNavigate(path) : undefined}
          />
          {!collapsed && onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="rounded-lg p-1.5 text-brand-muted hover:bg-brand-surface hover:text-brand-text cursor-pointer"
            >
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {!collapsed && (
          <div className="border-b border-brand-border bg-brand-surface/60 px-4 py-3">
            <Badge variant="primary" size="sm" dot>
              {roleLabel}
            </Badge>
            {user?.organization && (
              <p className="mt-1.5 truncate text-xs font-medium text-brand-muted">
                {user.organization}
              </p>
            )}
          </div>
        )}

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {items.map((item) => {
            const active = isNavItemActive(item.path, currentPath)
            const Icon = item.icon

            return (
              <a
                key={item.key || item.path}
                href={item.path}
                title={collapsed ? item.label : undefined}
                aria-current={active ? 'page' : undefined}
                onClick={(event) => handleLinkClick(event, item)}
                className={`flex items-center rounded-xl py-2.5 text-sm font-medium transition-colors ${
                  collapsed ? 'justify-center px-2.5' : 'gap-3 px-3.5'
                } ${
                  active
                    ? 'bg-brand-sage text-brand-forest font-semibold'
                    : 'text-brand-text hover:bg-brand-cream hover:text-brand-forest'
                }`}
              >
                {Icon && (
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? 'text-brand-forest' : 'text-brand-muted'
                    }`}
                    aria-hidden="true"
                  />
                )}
                {!collapsed && <span className="truncate">{item.label}</span>}
              </a>
            )
          })}
        </nav>

        <div className="border-t border-brand-border p-3 space-y-1">
          {collapsed && onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="flex w-full items-center justify-center rounded-xl p-2.5 text-brand-muted hover:bg-brand-surface hover:text-brand-text cursor-pointer"
            >
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              title={collapsed ? 'Logout' : undefined}
              className={`flex w-full items-center rounded-xl py-2.5 text-sm font-medium text-brand-text transition-colors hover:bg-red-50 hover:text-red-700 cursor-pointer ${
                collapsed ? 'justify-center px-2.5' : 'gap-3 px-3.5'
              }`}
            >
              <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              {!collapsed && <span>Logout</span>}
            </button>
          )}
        </div>
      </aside>

      <MobileNavigation
        isOpen={mobileOpen}
        onClose={onCloseMobile}
        mode="dashboard"
        links={items}
        currentPath={currentPath}
        onNavigate={onNavigate}
        role={role}
        user={user}
        onLogout={onLogout}
      />
    </>
  )
}
