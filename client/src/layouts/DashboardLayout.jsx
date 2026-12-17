import { useMemo, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { DashboardHeader, DashboardSidebar } from '../components/layout'
import { useAuth } from '../context'
import { DEMO_ADMIN_NOTIFICATIONS } from '../data/adminNotificationsData.js'
import { DEMO_DONOR_NOTIFICATIONS } from '../data/donorNotificationsData.js'
import { DEMO_RECEIVER_NOTIFICATIONS } from '../data/receiverNotificationsData.js'

const DEFAULT_USERS = {
  donor: {
    name: 'Donor Member',
    email: 'donor@foodcircle.example',
    organization: 'GreenLeaf Kitchen (Demo)',
    role: 'donor',
  },
  receiver: {
    name: 'Receiver Member',
    email: 'receiver@foodcircle.example',
    organization: 'Asha Kiran Children’s Home (Demo)',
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

function getRoleHeaderNotifications(role) {
  if (role === 'admin') {
    return DEMO_ADMIN_NOTIFICATIONS.slice(0, 4).map((item) => ({
      id: item.id,
      title: item.title,
      message: item.description,
      time: item.dateTime,
      read: item.read,
      targetPath: item.targetPath || '/admin/notifications',
    }))
  }

  if (role === 'receiver') {
    return DEMO_RECEIVER_NOTIFICATIONS.slice(0, 4).map((item) => ({
      id: item.id,
      title: item.title,
      message: item.description,
      time: item.timestamp,
      read: item.isRead,
      targetPath: item.targetPath || '/receiver/notifications',
    }))
  }

  return DEMO_DONOR_NOTIFICATIONS.slice(0, 4).map((item) => ({
    id: item.id,
    title: item.title,
    message: item.description,
    time: item.timestamp,
    read: item.isRead,
    targetPath: item.targetPath || '/donor/notifications',
  }))
}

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
  const { user: authUser, logout } = useAuth()

  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const [readIds, setReadIds] = useState(() => new Set())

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

  const notifications = useMemo(() => {
    return getRoleHeaderNotifications(role).map((item) => ({
      ...item,
      read: item.read || readIds.has(item.id),
    }))
  }, [role, readIds])

  const handleNavigate = (path) => {
    setSearchValue('')
    navigate(path)
    setMobileOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleLogout = () => {
    logout('')
    setSearchValue('')
    setMobileOpen(false)
    navigate('/login', { replace: true })
  }

  const handleMarkAllRead = () => {
    setReadIds((prev) => {
      const next = new Set(prev)
      notifications.forEach((item) => next.add(item.id))
      return next
    })
  }

  const handleNotificationClick = (clicked) => {
    setReadIds((prev) => {
      const next = new Set(prev)
      next.add(clicked.id)
      return next
    })
    handleNavigate(clicked.targetPath || `/${role}/notifications`)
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
          notifications={notifications}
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
