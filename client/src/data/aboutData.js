import {
  AlertCircle,
  BellRing,
  Building2,
  Calendar,
  CheckCircle2,
  ChefHat,
  Clock,
  Compass,
  Eye,
  HandHeart,
  Home,
  Layers,
  MapPin,
  PackageCheck,
  Route,
  Scale,
  ShieldCheck,
  Store,
  Target,
  Truck,
  Users,
} from 'lucide-react'

export const FOOD_WASTE_PROBLEMS = [
  {
    title: 'Surplus Food Without Visibility',
    description:
      'Restaurants, hotels, bakeries, hostels, and event organizers regularly end up with edible surplus food, without knowing which nearby organizations need it immediately.',
    icon: Store,
  },
  {
    title: 'Communities Struggling to Locate Food',
    description:
      'Orphanages, old-age homes, NGOs, and community food centres often lack timely visibility into where surplus food is available nearby.',
    icon: MapPin,
  },
  {
    title: 'Slow Manual Coordination',
    description:
      'Relying on phone calls and scattered messaging groups delays responses while perishable prepared food loses freshness.',
    icon: Clock,
  },
  {
    title: 'Unmatched Batch Quantities',
    description:
      'Small surplus batches may not meet a single large organization’s full need, yet could meaningfully support multiple smaller receivers.',
    icon: Layers,
  },
  {
    title: 'Logistics & Handover Uncertainty',
    description:
      'Transportation arrangements, pickup timing mismatches, and the absence of status tracking leave donations unverified from listing to delivery.',
    icon: Truck,
  },
]

export const PROPOSED_SOLUTION_PILLARS = [
  {
    title: 'Structured Surplus Listings',
    description:
      'Donors register once and publish food details with photographs, available quantities, pickup windows, and preferred transport options.',
    icon: PackageCheck,
  },
  {
    title: 'Receiver Discovery & Preferences',
    description:
      'Receiver organizations register their profiles, specify dietary or food requirements, set preferred pickup distances, and browse nearby donations.',
    icon: Compass,
  },
  {
    title: 'Priority-Based Matching Queue',
    description:
      'Eligible receivers are organized in a transparent priority queue evaluated by distance, food fit, pickup availability, and waiting time.',
    icon: Route,
  },
  {
    title: 'Single or Split Allocation & Handover',
    description:
      'Donors choose to assign a listing to one receiver or split quantities across multiple receivers, then coordinate pickup and confirm handover completion.',
    icon: ShieldCheck,
  },
]

export const PROJECT_MISSION = {
  title: 'Project Mission',
  statement:
    'To bridge the gap between surplus edible food and community food needs through an organized, location-aware digital redistribution network that guides every donation from listing to confirmed handover.',
  highlights: [
    'Connect nearby food donors and receivers at the right time',
    'Replace ad-hoc phone coordination with structured workflows',
    'Ensure small and large surplus quantities alike reach beneficiaries',
  ],
  icon: Target,
}

export const PROJECT_VISION = {
  title: 'Project Vision',
  statement:
    'Communities where edible surplus food is reliably rescued and shared with dignity—eliminating preventable food waste while strengthening local food support networks.',
  highlights: [
    'Transparent priority-based allocation across local organizations',
    'Clear coordination for timing, quantity splits, and transportation',
    'Accountable end-to-end handover verification for every meal batch',
  ],
  icon: Eye,
}

export const MAIN_OBJECTIVES = [
  {
    title: 'Centralized Surplus Publishing',
    description:
      'Provide donors with an intuitive flow to list edible food, upload photos, enter quantities, and define pickup windows.',
    icon: PackageCheck,
  },
  {
    title: 'Location-Based Matching',
    description:
      'Match surplus food listings with nearby registered organizations within their configured distance preferences.',
    icon: MapPin,
  },
  {
    title: 'Fair Priority Allocation',
    description:
      'Rank eligible receivers using distance, food requirements, pickup readiness, and waiting time.',
    icon: Scale,
  },
  {
    title: 'Flexible Quantity Splitting',
    description:
      'Allow donors to allocate food to a single receiver or divide available portions across multiple receivers.',
    icon: Layers,
  },
  {
    title: 'Streamlined Logistics & Alerts',
    description:
      'Coordinate pickup timings, transportation options, and timely status notifications in one workspace.',
    icon: BellRing,
  },
  {
    title: 'Complete Handover Lifecycle',
    description:
      'Track each donation transparently from creation and reservation through confirmed handover completion.',
    icon: CheckCircle2,
  },
]

export const PARTICIPANT_GROUPS = {
  donors: [
    { label: 'Restaurants & Cafés', icon: ChefHat },
    { label: 'Hotels & Hospitality', icon: Building2 },
    { label: 'Hostels & Canteens', icon: Home },
    { label: 'Bakeries & Confectioneries', icon: Store },
    { label: 'Event Organizers & Caterers', icon: Calendar },
    { label: 'Households with Surplus', icon: HandHeart },
  ],
  receivers: [
    { label: 'Orphanages & Children’s Homes', icon: Users },
    { label: 'Old-Age & Care Homes', icon: Home },
    { label: 'Registered NGOs', icon: ShieldCheck },
    { label: 'Community Food Centres', icon: MapPin },
  ],
}

export const PROBLEM_ALERT_ICON = AlertCircle
