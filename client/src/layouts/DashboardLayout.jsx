import { useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { DashboardHeader, DashboardSidebar } from '../components/layout'

const DEFAULT_USERS = {
  donor: {
    name: 'Donor Member',
    email: 'donor@sharebite.example',
    organization: 'Donor Account (Demo)',
    role: 'donor',
  },
  receiver: {
    name: 'Receiver Member',
    email: 'receiver@sharebite.example',
    organization: 'Receiver Organization (Demo)',
    role: 'receiver',
  },
  admin: {
    name: 'Platform Admin',
    email: 'admin@sharebite.example',
    organization: 'ShareBite Operations',
    role: 'admin',
  },
}

const DEFAULT_NOTIFICATIONS = [
  {
    id: 'demo-notif-1',
    title: 'Sample pickup reminder',
    message: 'Demo notification placeholder for upcoming food pickup coordination.',
    time: 'Demo preview',
    read: false,
  },
  {
    id: 'demo-notif-2',
    title: 'Sample receiver request',
    message: 'Demo notification placeholder when an organization requests a listing.',
    time: 'Demo preview',
    read: false,
  },
]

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
  const [notifications, setNotifications] = useState(DEFAULT_NOTIFICATIONS)

  const activeUser = user || DEFAULT_USERS[role] || DEFAULT_USERS.donor

  const handleNavigate = (path) => {
    navigate(path)
    setMobileOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })))
  }

  const handleNotificationClick = (clicked) => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === clicked.id ? { ...item, read: true } : item,
      ),
    )
    handleNavigate(`/${role}/notifications`)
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
          showSearch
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
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
