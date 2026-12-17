import {
  Building2,
  CheckCircle2,
  Clock,
  HandHeart,
  Package,
  Users,
} from 'lucide-react'

/**
 * Clearly labelled sample summary cards for the FoodCircle Admin Dashboard UI preview.
 * Not live platform statistics.
 */
export const ADMIN_SUMMARY_CARDS = [
  {
    id: 'total-users',
    label: 'Total Users',
    value: '128 (Sample)',
    note: 'Demo count',
    icon: Users,
    tint: 'bg-brand-cream border-brand-border',
  },
  {
    id: 'total-donors',
    label: 'Total Donors',
    value: '74 (Sample)',
    note: 'Demo count',
    icon: HandHeart,
    tint: 'bg-brand-sage/55 border-brand-primary/20',
  },
  {
    id: 'total-receivers',
    label: 'Total Receivers',
    value: '54 (Sample)',
    note: 'Demo count',
    icon: Building2,
    tint: 'bg-white border-brand-border',
  },
  {
    id: 'total-donations',
    label: 'Total Donations',
    value: '96 (Sample)',
    note: 'Demo count',
    icon: Package,
    tint: 'bg-brand-sage/45 border-brand-primary/20',
  },
  {
    id: 'successful-handovers',
    label: 'Successful Handovers',
    value: '68 (Sample)',
    note: 'Demo count',
    icon: CheckCircle2,
    tint: 'bg-brand-yellow/45 border-brand-yellow',
  },
  {
    id: 'pending-requests',
    label: 'Pending Requests',
    value: '14 (Sample)',
    note: 'Demo count',
    icon: Clock,
    tint: 'bg-brand-cream/85 border-brand-border',
  },
]

export const DEMO_RECENT_REGISTRATIONS = [
  {
    id: 'reg-1',
    name: 'Asha Kiran Children’s Home (Demo)',
    role: 'Food Receiver',
    location: 'Ulsoor, Bengaluru (Sample)',
    status: 'Pending Review',
    badgeVariant: 'warning',
    dateLabel: 'Sample entry · Today',
  },
  {
    id: 'reg-2',
    name: 'GreenLeaf Kitchen (Demo)',
    role: 'Food Donor',
    location: 'Indiranagar, Bengaluru (Sample)',
    status: 'Sample Active',
    badgeVariant: 'success',
    dateLabel: 'Sample entry · Yesterday',
  },
  {
    id: 'reg-3',
    name: 'Seva Sadan Old-Age Home (Demo)',
    role: 'Food Receiver',
    location: 'Jayanagar, Bengaluru (Sample)',
    status: 'Sample Active',
    badgeVariant: 'primary',
    dateLabel: 'Sample entry · 2 days ago',
  },
]

export const DEMO_RECENT_DONATIONS = [
  {
    id: 'adm-don-1',
    foodName: 'Surplus Vegetarian Meal Packs',
    donorName: 'GreenLeaf Kitchen (Demo)',
    quantity: '35 Meals',
    location: 'Indiranagar (Approx.)',
    status: 'Available',
    badgeVariant: 'success',
  },
  {
    id: 'adm-don-2',
    foodName: 'Evening Bakery Bread & Rolls',
    donorName: 'Harvest Hearth Bakery (Demo)',
    quantity: '18 Packets',
    location: 'Koramangala (Approx.)',
    status: 'Partially Reserved',
    badgeVariant: 'warning',
  },
  {
    id: 'adm-don-3',
    foodName: 'Fresh Fruit & Vegetable Crates',
    donorName: 'Annapurna Hostel Mess (Demo)',
    quantity: '22 Kg',
    location: 'Malleshwaram (Approx.)',
    status: 'Completed',
    badgeVariant: 'primary',
  },
]

export const DEMO_RECENT_REQUESTS = [
  {
    id: 'adm-req-1',
    organization: 'Asha Kiran Children’s Home (Demo)',
    donationTitle: 'Surplus Vegetarian Meal Packs',
    quantity: '20 Meals requested',
    status: 'Pending',
    badgeVariant: 'warning',
  },
  {
    id: 'adm-req-2',
    organization: 'Karuna Community Shelter (Demo)',
    donationTitle: 'Evening Bakery Bread & Rolls',
    quantity: '10 Packets allocated',
    status: 'Accepted',
    badgeVariant: 'success',
  },
  {
    id: 'adm-req-3',
    organization: 'Hope Kitchen NGO (Demo)',
    donationTitle: 'Cooked Rice & Dal Containers',
    quantity: '15 Kg requested',
    status: 'Partially Allocated',
    badgeVariant: 'primary',
  },
]

export const DEMO_ACTIVITY_BREAKDOWN = [
  {
    id: 'act-completed',
    label: 'Completed Handovers (Sample)',
    countLabel: '68 of 96 sample donations',
    percentage: 71,
    barColor: 'bg-brand-primary',
  },
  {
    id: 'act-active',
    label: 'Active & Scheduled Pickups (Sample)',
    countLabel: '19 of 96 sample donations',
    percentage: 20,
    barColor: 'bg-brand-secondary',
  },
  {
    id: 'act-expired',
    label: 'Cancelled or Expired Listings (Sample)',
    countLabel: '9 of 96 sample donations',
    percentage: 9,
    barColor: 'bg-amber-400',
  },
]
