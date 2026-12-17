import { useEffect, useRef, useState } from 'react'
import { Bell, ChevronDown, LogOut, Menu, Search, Settings, User } from 'lucide-react'
import { Badge } from '../common'
import { ROLE_LABELS } from './navConfig.js'

/**
 * Responsive dashboard top header with welcome/title, visual search bar, notifications, and profile dropdown.
 */
export default function DashboardHeader({
  title = 'Dashboard',
  subtitle = '',
  showSearch = true,
  searchPlaceholder = 'Search donations, requests...',
  searchValue,
  onSearchChange,
  onOpenMobileMenu,
  notifications = [],
  unreadCount = null,
  onNotificationClick,
  onMarkAllRead,
  user = { name: 'FoodCircle User', email: 'member@foodcircle.org', role: 'donor' },
  onProfileClick,
  onSettingsClick,
  onLogout,
}) {
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const headerRef = useRef(null)

  const badgeCount =
    unreadCount !== null
      ? unreadCount
      : notifications.filter((item) => !item.read).length

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setNotifOpen(false)
        setProfileOpen(false)
      }
    }

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setNotifOpen(false)
        setProfileOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    window.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      window.removeEventListener('keydown', handleEscape)
    }
  }, [])

  const initials = (user?.name || 'FC')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-brand-border bg-white/95 px-4 backdrop-blur-sm sm:px-6"
    >
      <div className="flex min-w-0 items-center gap-3">
        {onOpenMobileMenu && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="inline-flex items-center justify-center rounded-xl border border-brand-border p-2 text-brand-text hover:bg-brand-surface lg:hidden cursor-pointer"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
        <div className="min-w-0">
          <h1 className="truncate text-lg font-semibold text-brand-text sm:text-xl">
            {title}
          </h1>
          {subtitle && (
            <p className="hidden truncate text-xs text-brand-muted sm:block">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {showSearch && (
          <div className="relative hidden md:block w-56 lg:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label={searchPlaceholder}
              placeholder={searchPlaceholder}
              value={onSearchChange ? (searchValue ?? '') : undefined}
              onChange={
                onSearchChange
                  ? (event) => onSearchChange(event.target.value)
                  : undefined
              }
              className="h-10 w-full rounded-xl border border-brand-border bg-brand-cream/60 pl-9 pr-3.5 text-sm text-brand-text placeholder:text-brand-muted/80 transition-colors focus:border-brand-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-secondary/25"
            />
          </div>
        )}

        {/* Notifications dropdown */}
        <div className="relative">
          <button
            type="button"
            aria-label="Notifications"
            aria-expanded={notifOpen}
            onClick={() => {
              setNotifOpen((prev) => !prev)
              setProfileOpen(false)
            }}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-brand-border bg-white text-brand-text transition-colors hover:bg-brand-cream cursor-pointer"
          >
            <Bell className="h-5 w-5" aria-hidden="true" />
            {badgeCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-primary px-1 text-[11px] font-bold text-white">
                {badgeCount > 9 ? '9+' : badgeCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div
              role="region"
              aria-label="Notifications list"
              className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-brand-border bg-white shadow-lg"
            >
              <div className="flex items-center justify-between border-b border-brand-border px-4 py-3">
                <span className="text-sm font-semibold text-brand-text">
                  Notifications
                </span>
                {badgeCount > 0 && onMarkAllRead && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="text-xs font-medium text-brand-primary hover:underline cursor-pointer"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-brand-border">
                {notifications.length === 0 ? (
                  <p className="px-4 py-6 text-center text-sm text-brand-muted">
                    No new notifications right now.
                  </p>
                ) : (
                  notifications.map((item, index) => (
                    <button
                      key={item.id || index}
                      type="button"
                      onClick={() => {
                        onNotificationClick?.(item)
                        setNotifOpen(false)
                      }}
                      className={`w-full px-4 py-3 text-left transition-colors hover:bg-brand-surface cursor-pointer ${
                        !item.read ? 'bg-brand-light/40' : ''
                      }`}
                    >
                      <p className="text-sm font-medium text-brand-text">
                        {item.title}
                      </p>
                      {item.message && (
                        <p className="mt-0.5 text-xs text-brand-muted line-clamp-2">
                          {item.message}
                        </p>
                      )}
                      {item.time && (
                        <p className="mt-1 text-[11px] text-brand-muted">
                          {item.time}
                        </p>
                      )}
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User profile dropdown */}
        <div className="relative">
          <button
            type="button"
            aria-expanded={profileOpen}
            aria-haspopup="menu"
            onClick={() => {
              setProfileOpen((prev) => !prev)
              setNotifOpen(false)
            }}
            className="flex items-center gap-2.5 rounded-xl border border-brand-border bg-white py-1.5 pl-2 pr-2.5 text-left transition-colors hover:bg-brand-surface cursor-pointer"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-primary text-xs font-semibold text-white">
              {initials || 'FC'}
            </span>
            <span className="hidden sm:block leading-tight">
              <span className="block max-w-32 truncate text-sm font-medium text-brand-text">
                {user?.name || 'FoodCircle User'}
              </span>
              <span className="block text-[11px] text-brand-muted">
                {ROLE_LABELS[user?.role] || user?.role || 'Member'}
              </span>
            </span>
            <ChevronDown
              className="h-4 w-4 text-brand-muted shrink-0"
              aria-hidden="true"
            />
          </button>

          {profileOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-60 rounded-2xl border border-brand-border bg-white p-1.5 shadow-lg"
            >
              <div className="border-b border-brand-border px-3 py-2.5">
                <p className="truncate text-sm font-semibold text-brand-text">
                  {user?.name || 'FoodCircle User'}
                </p>
                {user?.email && (
                  <p className="truncate text-xs text-brand-muted">
                    {user.email}
                  </p>
                )}
                {user?.role && (
                  <Badge variant="primary" size="sm" className="mt-2">
                    {ROLE_LABELS[user.role] || user.role}
                  </Badge>
                )}
              </div>

              <div className="py-1">
                {onProfileClick && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileOpen(false)
                      onProfileClick()
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-brand-text hover:bg-brand-surface cursor-pointer"
                  >
                    <User className="h-4 w-4 text-brand-muted" aria-hidden="true" />
                    <span>Profile</span>
                  </button>
                )}
                {onSettingsClick && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileOpen(false)
                      onSettingsClick()
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-brand-text hover:bg-brand-surface cursor-pointer"
                  >
                    <Settings className="h-4 w-4 text-brand-muted" aria-hidden="true" />
                    <span>Settings</span>
                  </button>
                )}
                {onLogout && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileOpen(false)
                      onLogout()
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Logout</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
