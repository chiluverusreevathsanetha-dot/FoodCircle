export const ADMIN_DATE_TIME_OPTIONS = [
  { value: 'dd-mmm-12h', label: '14 Dec 2026 · 12-hour (AM/PM)' },
  { value: 'iso-24h', label: '2026-12-14 · 24-hour' },
  { value: 'mmm-dd-12h', label: 'Dec 14, 2026 · 12-hour (AM/PM)' },
]

export const ADMIN_DEFAULT_VIEW_OPTIONS = [
  { value: '/admin/dashboard', label: 'Overview Dashboard' },
  { value: '/admin/users', label: 'User Management' },
  { value: '/admin/organizations', label: 'Organization Management' },
  { value: '/admin/requests', label: 'Request Management' },
  { value: '/admin/pickups', label: 'Pickup Monitoring' },
  { value: '/admin/analytics', label: 'Reports & Analytics' },
]

export const ADMIN_ROLE_OPTIONS = [
  { value: 'Platform Administrator', label: 'Platform Administrator' },
  { value: 'Operations Moderator', label: 'Operations Moderator' },
  { value: 'Community Trust Lead', label: 'Community Trust Lead' },
]

export const DEFAULT_ADMIN_MODERATION_ITEMS = [
  {
    key: 'reportedDonations',
    label: 'Reported donation alerts',
    description:
      'Highlight listings flagged for food safety deadlines or mismatched details.',
  },
  {
    key: 'organizationApplications',
    label: 'Organization applications',
    description:
      'Notify moderators when new NGOs, orphanages, or community centres await approval.',
  },
  {
    key: 'disputedPickups',
    label: 'Disputed pickups',
    description:
      'Prioritize handover mismatches or unresolved collection discrepancies.',
  },
  {
    key: 'suspiciousActivityAlerts',
    label: 'Suspicious activity alerts',
    description:
      'Flag unusual bulk request volume or repeated late cancellations for oversight review.',
  },
]

export const DEFAULT_PLATFORM_NOTIFICATION_ITEMS = [
  {
    key: 'dailyDigest',
    label: 'Daily rescue digest summary',
    description: 'Sample daily overview of rescued meals and active pickups.',
  },
  {
    key: 'systemHealthNotices',
    label: 'System maintenance notices',
    description: 'Receive advisory alerts for scheduled platform updates.',
  },
]

export const DEMO_ACTIVE_SESSIONS = [
  {
    id: 'sess-1',
    device: 'Current Browser Preview (Chrome on Windows)',
    location: 'Bengaluru Region (Sample)',
    lastActive: 'Active now (Demo session)',
    current: true,
  },
  {
    id: 'sess-2',
    device: 'Operations Tablet (Safari on iPadOS)',
    location: 'Bengaluru Region (Sample)',
    lastActive: 'Yesterday · 07:40 PM (Sample)',
    current: false,
  },
]

/**
 * Default demo state for FoodCircle Admin Settings.
 */
export const INITIAL_ADMIN_SETTINGS = {
  profile: {
    fullName: 'Siddharth Rao (Demo Admin)',
    email: 'admin-demo@foodcircle.example',
    phone: '+91 98000 55000',
    role: 'Platform Administrator',
  },
  security: {
    twoFactorEnabledDemo: true,
  },
  platform: {
    platformName: 'FoodCircle',
    platformTagline: 'Rescue Food. Share Hope. Build a Better Circle.',
    dateTimeFormat: 'dd-mmm-12h',
    defaultDashboardView: '/admin/dashboard',
    defaultNotifications: {
      dailyDigest: true,
      systemHealthNotices: true,
    },
  },
  moderation: {
    reportedDonations: true,
    organizationApplications: true,
    disputedPickups: true,
    suspiciousActivityAlerts: true,
  },
}
