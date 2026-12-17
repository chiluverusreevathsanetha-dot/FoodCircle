export const ADMIN_NOTIFICATION_STATUS_FILTERS = [
  { key: 'all', label: 'All Notifications' },
  { key: 'unread', label: 'Unread' },
  { key: 'read', label: 'Read' },
  { key: 'high', label: 'High Priority' },
]

export const ADMIN_NOTIFICATION_CATEGORIES = [
  'New User Registrations',
  'Organization Applications',
  'Reported Donations',
  'Reported Requests',
  'Delayed Pickups',
  'Disputed Handovers',
  'System Alerts',
  'Platform Announcements',
]

export const ADMIN_CATEGORY_FILTER_OPTIONS = [
  { value: 'All', label: 'All Categories' },
  ...ADMIN_NOTIFICATION_CATEGORIES.map((category) => ({
    value: category,
    label: category,
  })),
]

export const ANNOUNCEMENT_AUDIENCE_OPTIONS = [
  { value: 'All Users', label: 'All Users (Donors & Receivers)' },
  { value: 'Donors', label: 'Food Donors Only' },
  { value: 'Receivers', label: 'Receiver Organizations Only' },
]

/**
 * Sample administrative notifications for FoodCircle Admin Notifications Management preview.
 * Intentionally excludes private user details (phone numbers, personal emails, street addresses).
 */
export const DEMO_ADMIN_NOTIFICATIONS = [
  {
    id: 'adm-notif-1',
    title: 'Disputed handover flagged for review (PCK-DEMO-405)',
    description:
      'A quantity mismatch was reported during collection of a cooked meal listing. Review pickup confirmation logs and monitoring notes.',
    category: 'Disputed Handovers',
    priority: 'High',
    dateTime: '2026-12-14 · 05:45 PM (Demo)',
    read: false,
    targetPath: '/admin/pickups',
    details:
      'Sample dispute audit alert referencing Pickup ID PCK-DEMO-405. Exact donor street addresses and personal phone numbers remain hidden pending review.',
  },
  {
    id: 'adm-notif-2',
    title: 'New receiver organization application awaiting review',
    description:
      'An orphanage applicant (org-demo-201) has completed email verification and awaits administrator approval.',
    category: 'Organization Applications',
    priority: 'High',
    dateTime: '2026-12-14 · 04:20 PM (Demo)',
    read: false,
    targetPath: '/admin/organizations',
    details:
      'Email verification is separate from organization approval. Review beneficiary capacity and registration details in Organization Management.',
  },
  {
    id: 'adm-notif-3',
    title: 'Flagged food request queued for allocation oversight',
    description:
      'Request REQ-DEMO-301 was flagged because the requesting organization is still pending administrative review.',
    category: 'Reported Requests',
    priority: 'High',
    dateTime: '2026-12-14 · 03:50 PM (Demo)',
    read: false,
    targetPath: '/admin/requests',
    details:
      'Administrators monitor request fairness and flags without overriding donor allocation control.',
  },
  {
    id: 'adm-notif-4',
    title: 'Delivery pickup delayed (~35 mins) on PCK-DEMO-403',
    description:
      'Donor-managed transport reported evening traffic congestion. Receiver coordinator has been notified in demo preview.',
    category: 'Delayed Pickups',
    priority: 'Medium',
    dateTime: '2026-12-14 · 02:15 PM (Demo)',
    read: false,
    targetPath: '/admin/pickups',
    details:
      'Monitoring note confirmed produce remains safely within its food safety window.',
  },
  {
    id: 'adm-notif-5',
    title: 'Donation safety deadline inspection alert',
    description:
      'One perishable bakery listing (DON-DEMO-14) was flagged for short remaining safety window review before pickup.',
    category: 'Reported Donations',
    priority: 'Medium',
    dateTime: '2026-12-13 · 06:10 PM (Demo)',
    read: true,
    targetPath: '/admin/donations',
    details:
      'Automated safety-window threshold preview alert. Connect backend monitoring rules for live inspection alerts.',
  },
  {
    id: 'adm-notif-6',
    title: 'Scheduled maintenance window advisory (System Demo)',
    description:
      'Sample platform notice reminding teams to verify scheduled pickup timestamps ahead of weekend community drives.',
    category: 'System Alerts',
    priority: 'High',
    dateTime: '2026-12-13 · 11:00 AM (Demo)',
    read: false,
    targetPath: '/admin/dashboard',
    details:
      'Static system alert placeholder showing how operational advisories appear in the Admin notification queue.',
  },
  {
    id: 'adm-notif-7',
    title: 'New donor and receiver account registrations batch',
    description:
      'Three new sample accounts registered under Donor and Receiver roles during the latest demo onboarding cycle.',
    category: 'New User Registrations',
    priority: 'Low',
    dateTime: '2026-12-12 · 04:05 PM (Demo)',
    read: true,
    targetPath: '/admin/users',
    details:
      'View basic registration dates and email verification status inside User Management.',
  },
  {
    id: 'adm-notif-8',
    title: 'Weekend Food Rescue Guidelines Reminder',
    description:
      'Platform announcement preview encouraging donors to set clear safety deadlines and storage instructions on cooked meals.',
    category: 'Platform Announcements',
    priority: 'Low',
    dateTime: '2026-12-11 · 09:30 AM (Demo)',
    read: true,
    targetPath: '/admin/notifications',
    targetAudience: 'All Users',
    details:
      'Target audience: All Users. Demo announcement item for previewing published platform communications.',
  },
]
