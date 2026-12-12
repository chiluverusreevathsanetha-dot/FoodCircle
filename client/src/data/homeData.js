import {
  BellRing,
  Building2,
  CheckCircle2,
  Clock,
  Layers,
  MapPin,
  PackagePlus,
  Route,
  Scale,
  ShieldCheck,
  Sparkles,
  Truck,
  Users,
} from 'lucide-react'

export const PROBLEM_POINTS = [
  'Restaurants, bakeries, hotels, and event organizers often have surplus edible food at the end of service.',
  'Orphanages, old-age homes, NGOs, and community centres struggle to discover nearby food donations in time.',
  'Manual coordination over phone calls and messaging apps is slow, unorganized, and error-prone.',
  'Small food batches may not serve a large shelter alone, yet could easily help multiple smaller receivers.',
  'No centralized system exists to track reservations, pickup timings, transport, and verified handovers.',
]

export const SOLUTION_POINTS = [
  {
    title: 'Centralized Surplus Publishing',
    description:
      'Donors publish food details, photos, quantities, pickup windows, and transport options in seconds.',
    icon: PackagePlus,
  },
  {
    title: 'Location & Priority Matching',
    description:
      'Eligible nearby receivers are ranked automatically by distance, food fit, availability, and waiting time.',
    icon: MapPin,
  },
  {
    title: 'Single or Multi-Receiver Splits',
    description:
      'Donors can allocate an entire batch to one organization or divide quantities across multiple receivers.',
    icon: Scale,
  },
  {
    title: 'Verified Handover Tracking',
    description:
      'Both parties coordinate transport and pickup in one place, closing every donation with handover confirmation.',
    icon: ShieldCheck,
  },
]

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Publish Surplus Food Details',
    description:
      'Restaurants, bakeries, hostels, households, or event teams list available food with photos, portion counts, pickup timing, and transport preference.',
    icon: PackagePlus,
  },
  {
    step: '02',
    title: 'Location & Priority Matching',
    description:
      'ShareBite matches nearby registered receivers based on distance, food requirements, pickup readiness, and waiting time in a fair priority queue.',
    icon: Route,
  },
  {
    step: '03',
    title: 'Coordinate & Confirm Handover',
    description:
      'Once allocated to one or multiple receivers, both sides coordinate pickup and transportation, then confirm handover completion.',
    icon: CheckCircle2,
  },
]

export const DONOR_HIGHLIGHTS = [
  'Restaurants, hotels, cafés, and bakeries',
  'Hostels, corporate canteens, and households',
  'Event organizers and catering teams',
  'Choose single-receiver or split-quantity allocation',
]

export const RECEIVER_HIGHLIGHTS = [
  'Orphanages and children’s homes',
  'Old-age homes and care facilities',
  'Registered NGOs and charitable trusts',
  'Community food centres and shelters',
]

export const WHY_CHOOSE_FEATURES = [
  {
    title: 'Location-Based Discovery',
    description:
      'Connects donors and receivers within practical pickup radii so perishable food travels shorter distances quickly.',
    icon: MapPin,
  },
  {
    title: 'Priority-Based Allocation Queue',
    description:
      'Balances urgency, waiting time, food compatibility, and pickup availability for fair community distribution.',
    icon: Clock,
  },
  {
    title: 'Flexible Quantity Management',
    description:
      'Prevents partial waste by letting donors split surplus meals cleanly among multiple nearby organizations.',
    icon: Layers,
  },
  {
    title: 'Transport & Pickup Coordination',
    description:
      'Clarifies upfront whether the donor delivers, the receiver picks up, or shared logistics are needed.',
    icon: Truck,
  },
  {
    title: 'Timely Alerts & Notifications',
    description:
      'Keeps donors and receivers updated from listing publication through reservation and handover confirmation.',
    icon: BellRing,
  },
  {
    title: 'End-to-End Handover Accountability',
    description:
      'Tracks the complete journey from surplus listing to confirmed delivery so nothing falls through the cracks.',
    icon: Sparkles,
  },
]

/**
 * Clearly labelled demo impact metrics for homepage presentation only.
 */
export const DEMO_IMPACT_STATS = [
  {
    id: 'meals-rescued',
    value: '18,450+',
    label: 'Meals Rescued',
    note: 'Demo metric',
    icon: CheckCircle2,
  },
  {
    id: 'donor-partners',
    value: '320+',
    label: 'Active Food Donors',
    note: 'Demo metric',
    icon: Building2,
  },
  {
    id: 'receiver-orgs',
    value: '145+',
    label: 'NGOs & Community Centres',
    note: 'Demo metric',
    icon: Users,
  },
  {
    id: 'handover-rate',
    value: '96.4%',
    label: 'Confirmed Handover Rate',
    note: 'Demo metric',
    icon: ShieldCheck,
  },
]
