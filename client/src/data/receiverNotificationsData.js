import {
  AlertCircle,
  Bell,
  CalendarCheck2,
  CheckCircle2,
  HeartHandshake,
  PackageCheck,
  Scale,
  XCircle,
} from 'lucide-react'

export const RECEIVER_NOTIFICATION_FILTERS = [
  { id: 'All', label: 'All' },
  { id: 'Unread', label: 'Unread' },
  { id: 'Request Updates', label: 'Request Updates' },
  { id: 'Donation Updates', label: 'Donation Updates' },
  { id: 'Pickup Updates', label: 'Pickup Updates' },
  { id: 'System Updates', label: 'System Updates' },
]

/**
 * Clearly labelled demo notifications covering all requested receiver events.
 */
export const DEMO_RECEIVER_NOTIFICATIONS = [
  {
    id: 'rnotif-801',
    category: 'Request Updates',
    title: 'Food Donation Request Accepted (Demo)',
    description:
      'Morning Hearth Bakery accepted your request for 10 Packets. Check pickup details to confirm your collection time.',
    donationName: 'Evening Bakery Bread & Croissant Basket',
    timestamp: 'Dec 14, 2026 · 3:40 PM',
    read: false,
    targetPath: '/receiver/pickups?request=rreq-602',
    icon: CheckCircle2,
    tone: 'success',
  },
  {
    id: 'rnotif-802',
    category: 'Request Updates',
    title: 'Partial Quantity Allocated (Demo)',
    description:
      'Harvest Corner Market partially allocated 8 Kg out of your 14 Kg request so multiple nearby kitchens can share.',
    donationName: 'Fresh Seasonal Fruits & Leafy Greens',
    timestamp: 'Dec 14, 2026 · 2:15 PM',
    read: false,
    targetPath: '/receiver/requests',
    icon: Scale,
    tone: 'primary',
  },
  {
    id: 'rnotif-803',
    category: 'Pickup Updates',
    title: 'Donation Ready for Pickup (Demo)',
    description:
      'GreenLeaf Kitchen marked 15 Meals as Ready for Pickup. Acknowledge readiness before your volunteer leaves.',
    donationName: 'Surplus Vegetarian Rice & Curry Packs',
    timestamp: 'Dec 14, 2026 · 1:50 PM',
    read: false,
    targetPath: '/receiver/pickups',
    icon: PackageCheck,
    tone: 'warning',
  },
  {
    id: 'rnotif-804',
    category: 'Pickup Updates',
    title: 'Pickup Schedule Confirmed (Demo)',
    description:
      'Your collection window for Today, Dec 14 · 6:00 PM – 7:00 PM has been confirmed with the donor.',
    donationName: 'Fresh Seasonal Fruits & Leafy Greens',
    timestamp: 'Dec 14, 2026 · 12:30 PM',
    read: true,
    targetPath: '/receiver/pickups?request=rreq-603',
    icon: CalendarCheck2,
    tone: 'primary',
  },
  {
    id: 'rnotif-805',
    category: 'Donation Updates',
    title: 'Donor Cancelled Donation (Demo)',
    description:
      'Bistro Corner cancelled their scheduled soup and bread donation due to an unexpected kitchen closure.',
    donationName: 'Evening Soup & Bread Portions',
    timestamp: 'Dec 13, 2026 · 6:10 PM',
    read: true,
    targetPath: '/receiver/pickups',
    icon: XCircle,
    tone: 'danger',
  },
  {
    id: 'rnotif-806',
    category: 'Pickup Updates',
    title: 'Food Handover Completed (Demo)',
    description:
      'Collection of 20 Meals from Courtyard Dining Hall has been marked completed.',
    donationName: 'Event Salad Bowls & Grain Trays',
    timestamp: 'Dec 13, 2026 · 8:05 PM',
    read: true,
    targetPath: '/receiver/pickups',
    icon: HeartHandshake,
    tone: 'success',
  },
  {
    id: 'rnotif-807',
    category: 'Donation Updates',
    title: 'Saved Donation No Longer Available (Demo)',
    description:
      'Morning Vegetable Pulao Batch passed its food safety deadline and is no longer open for requests.',
    donationName: 'Morning Vegetable Pulao Batch',
    timestamp: 'Dec 13, 2026 · 4:05 PM',
    read: true,
    targetPath: '/receiver/saved',
    icon: AlertCircle,
    tone: 'warning',
  },
  {
    id: 'rnotif-808',
    category: 'System Updates',
    title: 'Live Notification Service Pending (Demo)',
    description:
      'Sample receiver notification feed is active. Real-time REST and Socket.IO updates will connect in a later phase.',
    donationName: 'FoodCircle Platform',
    timestamp: 'Dec 12, 2026 · 9:30 AM',
    read: true,
    targetPath: '/receiver/settings',
    icon: Bell,
    tone: 'neutral',
  },
]
