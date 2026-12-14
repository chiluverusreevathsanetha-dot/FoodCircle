import {
  BarChart3,
  Bell,
  Bookmark,
  Building2,
  ClipboardList,
  Inbox,
  LayoutDashboard,
  MapPin,
  Package,
  PlusCircle,
  Settings,
  SlidersHorizontal,
  Truck,
  User,
  Users,
} from 'lucide-react'

export const PUBLIC_NAV_LINKS = [
  { key: 'home', label: 'Home', path: '/' },
  { key: 'browse', label: 'Browse Food', path: '/browse' },
  { key: 'about', label: 'About', path: '/about' },
  { key: 'impact', label: 'Impact', path: '/#impact' },
]

export const ROLE_LABELS = {
  donor: 'Food Donor',
  receiver: 'Receiver / NGO',
  admin: 'Platform Admin',
}

export const ROLE_NAV_ITEMS = {
  donor: [
    { key: 'donor-overview', label: 'Overview', path: '/donor/dashboard', icon: LayoutDashboard },
    { key: 'donor-create', label: 'Create Donation', path: '/donor/donate', icon: PlusCircle },
    { key: 'donor-listings', label: 'My Donations', path: '/donor/donations', icon: Package },
    { key: 'donor-requests', label: 'Incoming Requests', path: '/donor/requests', icon: Inbox },
    { key: 'donor-pickups', label: 'Pickup Management', path: '/donor/pickups', icon: Truck },
    { key: 'donor-notifications', label: 'Notifications', path: '/donor/notifications', icon: Bell },
    { key: 'donor-profile', label: 'Profile', path: '/donor/profile', icon: User },
    { key: 'donor-settings', label: 'Settings', path: '/donor/settings', icon: Settings },
  ],
  receiver: [
    { key: 'receiver-overview', label: 'Overview', path: '/receiver/dashboard', icon: LayoutDashboard },
    { key: 'receiver-discover', label: 'Find Food', path: '/receiver/discover', icon: MapPin },
    { key: 'receiver-requests', label: 'My Requests', path: '/receiver/requests', icon: ClipboardList },
    { key: 'receiver-saved', label: 'Saved Donations', path: '/receiver/saved', icon: Bookmark },
    { key: 'receiver-pickups', label: 'Pickup Management', path: '/receiver/pickups', icon: Truck },
    { key: 'receiver-requirements', label: 'Food Requirements', path: '/receiver/requirements', icon: SlidersHorizontal },
    { key: 'receiver-notifications', label: 'Notifications', path: '/receiver/notifications', icon: Bell },
    { key: 'receiver-profile', label: 'Organization Profile', path: '/receiver/profile', icon: Building2 },
    { key: 'receiver-settings', label: 'Settings', path: '/receiver/settings', icon: Settings },
  ],
  admin: [
    { key: 'admin-overview', label: 'Overview', path: '/admin/dashboard', icon: LayoutDashboard },
    { key: 'admin-users', label: 'User Management', path: '/admin/users', icon: Users },
    { key: 'admin-orgs', label: 'Organization Management', path: '/admin/organizations', icon: Building2 },
    { key: 'admin-donations', label: 'Donation Management', path: '/admin/donations', icon: Package },
    { key: 'admin-requests', label: 'Request Management', path: '/admin/requests', icon: ClipboardList },
    { key: 'admin-pickups', label: 'Pickup Monitoring', path: '/admin/pickups', icon: Truck },
    { key: 'admin-analytics', label: 'Reports & Analytics', path: '/admin/analytics', icon: BarChart3 },
    { key: 'admin-notifications', label: 'Notifications', path: '/admin/notifications', icon: Bell },
    { key: 'admin-settings', label: 'Settings', path: '/admin/settings', icon: Settings },
  ],
}

export function isNavItemActive(itemPath, currentPath) {
  if (!currentPath || !itemPath) return false
  if (itemPath === '/') return currentPath === '/'
  if (
    itemPath.endsWith('/dashboard') &&
    currentPath === itemPath.slice(0, -'/dashboard'.length)
  ) {
    return true
  }
  return currentPath === itemPath || currentPath.startsWith(`${itemPath}/`)
}
