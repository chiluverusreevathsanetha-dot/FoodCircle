import {
  Activity,
  Bell,
  Building2,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  MapPin,
  Package,
  PlusCircle,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Users,
  Clock,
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
    { key: 'donor-create', label: 'Post Surplus Food', path: '/donor/donate', icon: PlusCircle },
    { key: 'donor-listings', label: 'My Donations', path: '/donor/donations', icon: Package },
    { key: 'donor-queue', label: 'Match Queue', path: '/donor/matches', icon: Users },
    { key: 'donor-handovers', label: 'Handovers', path: '/donor/handovers', icon: CheckCircle2 },
    { key: 'donor-notifications', label: 'Notifications', path: '/donor/notifications', icon: Bell },
  ],
  receiver: [
    { key: 'receiver-overview', label: 'Overview', path: '/receiver/dashboard', icon: LayoutDashboard },
    { key: 'receiver-discover', label: 'Nearby Food', path: '/receiver/discover', icon: MapPin },
    { key: 'receiver-queue', label: 'Priority Queue', path: '/receiver/queue', icon: Clock },
    { key: 'receiver-reservations', label: 'Reservations', path: '/receiver/reservations', icon: ClipboardList },
    { key: 'receiver-handovers', label: 'Handovers', path: '/receiver/handovers', icon: CheckCircle2 },
    { key: 'receiver-preferences', label: 'Preferences', path: '/receiver/preferences', icon: SlidersHorizontal },
  ],
  admin: [
    { key: 'admin-overview', label: 'Overview', path: '/admin/dashboard', icon: LayoutDashboard },
    { key: 'admin-orgs', label: 'Organizations', path: '/admin/organizations', icon: Building2 },
    { key: 'admin-donations', label: 'All Donations', path: '/admin/donations', icon: Package },
    { key: 'admin-matching', label: 'Matching Monitor', path: '/admin/matching', icon: Activity },
    { key: 'admin-audits', label: 'Handover Audits', path: '/admin/audits', icon: ShieldCheck },
    { key: 'admin-settings', label: 'Settings', path: '/admin/settings', icon: Settings },
  ],
}

export function isNavItemActive(itemPath, currentPath) {
  if (!currentPath || !itemPath) return false
  if (itemPath === '/') return currentPath === '/'
  return currentPath === itemPath || currentPath.startsWith(`${itemPath}/`)
}
