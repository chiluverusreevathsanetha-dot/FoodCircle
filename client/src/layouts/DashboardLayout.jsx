import { useMemo, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { DashboardHeader, DashboardSidebar } from '../components/layout'
import { DEMO_ADMIN_NOTIFICATIONS } from '../data/adminNotificationsData.js'
import { DEMO_DONOR_NOTIFICATIONS } from '../data/donorNotificationsData.js'
import { DEMO_RECEIVER_NOTIFICATIONS } from '../data/receiverNotificationsData.js'

const DEFAULT_USERS = {
  donor: {
    name: 'Donor Member',
    email: 'donor@sharebite.example',
    organization: 'GreenLeaf Kitchen (Demo)',
    role: 'donor',
  },
  receiver: {
    name: 'Receiver Member',
    email: 'receiver@sharebite.example',
    organization: 'Asha Kiran Children’s Home (Demo)',
    role: 'receiver',
  },
  admin: {
    name: 'Platform Admin',
    email: 'admin@sharebite.example',
    organization: 'ShareBite Operations',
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
  headerSubtitle = 'ShareBite Donor Workspace',
  searchPlaceholder = 'Search donations, requests...',
  user = null,
}) {
  const navigate = useNavigate()
  const location = useLocation()

  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const [readIds, setReadIds] = useState(() => new Set())

  const activeUser = user || DEFAULT_USERS[role] || DEFAULT_USERS.donor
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
    <div className="min-h-screen flex bg-brand-cream/65 text-brand-text">
      <DashboardSidebar
        role={role}
        currentPath={location.pathname}
        onNavigate={handleNavigate}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        user={activeUser}
        onLogout={() => handleNavigate('/login')}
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
          onLogout={() => handleNavigate('/login')}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-6xl">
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
