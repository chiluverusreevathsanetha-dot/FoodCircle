import {
  AlertTriangle,
  Bell,
  CalendarCheck2,
  CheckCircle2,
  Inbox,
  PackageCheck,
  XCircle,
} from 'lucide-react'

export const NOTIFICATION_FILTERS = [
  { id: 'All', label: 'All' },
  { id: 'Unread', label: 'Unread' },
  { id: 'Donation Updates', label: 'Donation Updates' },
  { id: 'Incoming Requests', label: 'Incoming Requests' },
  { id: 'Pickup Updates', label: 'Pickup Updates' },
  { id: 'System Updates', label: 'System Updates' },
]

/**
 * Clearly labelled sample notifications covering all requested donor events.
 */
export const DEMO_DONOR_NOTIFICATIONS = [
  {
    id: 'notif-401',
    category: 'Incoming Requests',
    title: 'New Food Request Received (Demo)',
    description:
      'Asha Kiran Children’s Home submitted a request for 15 Meals from your listing.',
    donationName: 'Surplus Vegetarian Rice & Curry Packs',
    timestamp: 'Dec 13, 2026 · 4:10 PM',
    read: false,
    targetPath: '/donor/requests?donation=don-101',
    icon: Inbox,
    tone: 'primary',
  },
  {
    id: 'notif-402',
    category: 'Donation Updates',
    title: 'Safety Deadline Approaching (Demo)',
    description:
      'Your bakery donation is approaching its food safety deadline. Review pending requests or pickup status soon.',
    donationName: 'Evening Bakery Bread & Croissant Basket',
    timestamp: 'Dec 13, 2026 · 3:45 PM',
    read: false,
    targetPath: '/donor/donations',
    icon: AlertTriangle,
    tone: 'warning',
  },
  {
    id: 'notif-403',
    category: 'Pickup Updates',
    title: 'Pickup Schedule Confirmed (Demo)',
    description:
      'Seva Bridge Foundation confirmed their collection window for Today, 7:00 PM – 7:30 PM.',
    donationName: 'Evening Bakery Bread & Croissant Basket',
    timestamp: 'Dec 13, 2026 · 2:55 PM',
    read: false,
    targetPath: '/donor/pickups',
    icon: CalendarCheck2,
    tone: 'primary',
  },
  {
    id: 'notif-404',
    category: 'Incoming Requests',
    title: 'Request Accepted & Allocated (Demo)',
    description:
      'You allocated 10 Packets to Seva Bridge Foundation. Pickup coordination is now active.',
    donationName: 'Evening Bakery Bread & Croissant Basket',
    timestamp: 'Dec 13, 2026 · 1:50 PM',
    read: true,
    targetPath: '/donor/requests?donation=don-102',
    icon: CheckCircle2,
    tone: 'success',
  },
  {
    id: 'notif-405',
    category: 'Incoming Requests',
    title: 'Receiver Cancelled Request (Demo)',
    description:
      'Kindred Hands Shelter cancelled their request for 5 Packets after receiving another nearby donation.',
    donationName: 'Evening Bakery Bread & Croissant Basket',
    timestamp: 'Dec 12, 2026 · 3:15 PM',
    read: true,
    targetPath: '/donor/requests',
    icon: XCircle,
    tone: 'danger',
  },
  {
    id: 'notif-406',
    category: 'Pickup Updates',
    title: 'Food Handover Completed (Demo)',
    description:
      'Handover of 30 Meals with Neighborhood Care Trust has been marked completed.',
    donationName: 'Event Salad Bowls & Grain Trays',
    timestamp: 'Dec 12, 2026 · 7:40 PM',
    read: true,
    targetPath: '/donor/pickups',
    icon: PackageCheck,
    tone: 'success',
  },
  {
    id: 'notif-407',
    category: 'System Updates',
    title: 'Real-Time Alerts Integration Ready (Demo)',
    description:
      'Sample notification feed is active. Live REST and Socket.IO updates will appear here once backend services connect.',
    donationName: null,
    timestamp: 'Dec 12, 2026 · 10:00 AM',
    read: true,
    targetPath: '/donor/settings',
    icon: Bell,
    tone: 'neutral',
  },
]
