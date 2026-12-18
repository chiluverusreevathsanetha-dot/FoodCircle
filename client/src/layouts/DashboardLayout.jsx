import { useCallback, useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { DashboardHeader, DashboardSidebar } from '../components/layout'
import { useAuth } from '../context'
import {
  fetchMyNotifications,
  getNotificationTargetPath,
  markAllMyNotificationsRead,
  markMyNotificationRead,
  onNotificationSync,
  subscribeToNotificationEvents,
} from '../services'
import { formatDateTimeLabel } from '../utils'

const DEFAULT_USERS = {
  donor: {
    name: 'Donor Member',
    email: 'donor@foodcircle.example',
    organization: '',
    role: 'donor',
  },
  receiver: {
    name: 'Receiver Member',
    email: 'receiver@foodcircle.example',
    organization: '',
    role: 'receiver',
  },
  admin: {
    name: 'Platform Admin',
    email: 'admin@foodcircle.example',
    organization: 'FoodCircle Operations',
    role: 'admin',
  },
}

const SEARCH_HIDDEN_PATHS = new Set(['/receiver/discover', '/receiver/saved'])

/**
 * Reusable role-aware dashboard shell combining DashboardSidebar, DashboardHeader, and <Outlet />.
 */
export default function DashboardLayout({
  role = 'donor',
  headerTitle = 'Welcome back, Donor!',
  headerSubtitle = 'FoodCircle Donor Workspace',
  searchPlaceholder = 'Search donations, requests...',
  user = null,
}) {
  const navigate = useNavigate()
  const location = useLocation()
  const { user: authUser, isAuthenticated, logout } = useAuth()

  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const [headerNotifications, setHeaderNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)

  const fallbackUser = user || DEFAULT_USERS[role] || DEFAULT_USERS.donor
  const activeUser = authUser
    ? {
        id: authUser.id,
        name: authUser.fullName || fallbackUser.name,
        email: authUser.email || fallbackUser.email,
        organization:
          authUser.organizationName || fallbackUser.organization || '',
        role: authUser.role || role,
      }
    : fallbackUser
  const showHeaderSearch = !SEARCH_HIDDEN_PATHS.has(location.pathname)

  const refreshHeaderNotifications = useCallback(async () => {
    if (!isAuthenticated || !authUser?.id) {
      setHeaderNotifications([])
      setUnreadCount(0)
      return
    }
    try {
      const response = await fetchMyNotifications({ page: 1, limit: 5 })
      const list = Array.isArray(response?.notifications)
        ? response.notifications
        : []
      setHeaderNotifications(
        list.map((item) => ({
          id: item.id,
          title: item.title,
          message: item.message,
          time: formatDateTimeLabel(item.createdAt),
          read: Boolean(item.isRead),
          type: item.type,
          relatedDonation: item.relatedDonation,
          relatedRequest: item.relatedRequest,
          targetPath:
            getNotificationTargetPath(item, authUser.role || role) ||
            `/${role}/notifications`,
        })),
      )
      setUnreadCount(
        typeof response?.unreadCount === 'number' ? response.unreadCount : 0,
      )
    } catch {
      // Fail gracefully in header without interrupting dashboard navigation
    }
  }, [isAuthenticated, authUser, role])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) refreshHeaderNotifications()
    })
    const unsubscribeSync = onNotificationSync(() => {
      if (active) refreshHeaderNotifications()
    })
    const unsubscribeRealtime = subscribeToNotificationEvents(() => {
      if (active) refreshHeaderNotifications()
    })

    return () => {
      active = false
      unsubscribeSync()
      unsubscribeRealtime()
    }
  }, [refreshHeaderNotifications])

  const handleNavigate = (path) => {
    setSearchValue('')
    navigate(path)
    setMobileOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleLogout = () => {
    setHeaderNotifications([])
    setUnreadCount(0)
    logout('')
    setSearchValue('')
    setMobileOpen(false)
    navigate('/login', { replace: true })
  }

  const handleMarkAllRead = async () => {
    if (!isAuthenticated || unreadCount === 0) return
    try {
      await markAllMyNotificationsRead()
    } catch {
      // Sync effect refreshes accurate server state if needed
    }
  }

  const handleNotificationClick = async (clicked) => {
    if (clicked?.id && !clicked.read) {
      try {
        await markMyNotificationRead(clicked.id)
      } catch {
        // Still allow navigation
      }
    }
    handleNavigate(clicked?.targetPath || `/${role}/notifications`)
  }

  return (
    <div className="min-h-screen flex bg-brand-cream/45 text-brand-text">
      <DashboardSidebar
        role={role}
        currentPath={location.pathname}
        onNavigate={handleNavigate}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        user={activeUser}
        onLogout={handleLogout}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader
          title={headerTitle}
          subtitle={headerSubtitle}
          showSearch={showHeaderSearch}
          searchPlaceholder={searchPlaceholder}
          searchValue={searchValue}
          onSearchChange={setSearchValue}
          onOpenMobileMenu={() => setMobileOpen(true)}
          notifications={headerNotifications}
          unreadCount={unreadCount}
          onNotificationClick={handleNotificationClick}
          onMarkAllRead={handleMarkAllRead}
          user={activeUser}
          onProfileClick={() => handleNavigate(`/${role}/profile`)}
          onSettingsClick={() => handleNavigate(`/${role}/settings`)}
          onLogout={handleLogout}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-7xl">
            <Outlet
              context={{
                headerSearch: showHeaderSearch ? searchValue : '',
                setHeaderSearch: setSearchValue,
              }}
            />
          </div>
        </main>
      </div>
    </div>
  )
}
