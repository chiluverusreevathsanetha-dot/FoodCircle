import {
  Building2,
  CheckCircle2,
  HandHeart,
  Scale,
  TrendingUp,
  Users,
} from 'lucide-react'

export const ANALYTICS_PERIOD_OPTIONS = [
  { value: '6m', label: 'Last 6 Months (Sample)' },
  { value: '3m', label: 'Last 3 Months (Sample)' },
  { value: '30d', label: 'Last 30 Days (Sample)' },
]

export const ANALYTICS_OVERVIEW_BY_PERIOD = {
  '6m': [
    {
      id: 'food-kg',
      label: 'Total Food Donated (kg)',
      value: '1,420 kg (Sample)',
      note: 'Demo metric',
      icon: Scale,
      tint: 'bg-brand-cream border-brand-border',
    },
    {
      id: 'handovers',
      label: 'Successful Handovers',
      value: '68 (Sample)',
      note: 'Demo metric',
      icon: CheckCircle2,
      tint: 'bg-brand-sage/55 border-brand-primary/20',
    },
    {
      id: 'active-donors',
      label: 'Active Donors',
      value: '46 (Sample)',
      note: 'Demo metric',
      icon: HandHeart,
      tint: 'bg-white border-brand-border',
    },
    {
      id: 'active-receivers',
      label: 'Active Receiver Organizations',
      value: '34 (Sample)',
      note: 'Demo metric',
      icon: Building2,
      tint: 'bg-brand-sage/45 border-brand-primary/20',
    },
    {
      id: 'rescue-rate',
      label: 'Food Rescue Success Rate',
      value: '78% (Sample)',
      note: 'Demo metric',
      icon: TrendingUp,
      tint: 'bg-brand-yellow/45 border-brand-yellow',
    },
    {
      id: 'beneficiaries',
      label: 'Total Beneficiaries Served',
      value: '2,850 (Sample)',
      note: 'Demo metric',
      icon: Users,
      tint: 'bg-brand-cream/85 border-brand-border',
    },
  ],
  '3m': [
    {
      id: 'food-kg',
      label: 'Total Food Donated (kg)',
      value: '845 kg (Sample)',
      note: 'Demo metric',
      icon: Scale,
      tint: 'bg-brand-cream border-brand-border',
    },
    {
      id: 'handovers',
      label: 'Successful Handovers',
      value: '41 (Sample)',
      note: 'Demo metric',
      icon: CheckCircle2,
      tint: 'bg-brand-sage/55 border-brand-primary/20',
    },
    {
      id: 'active-donors',
      label: 'Active Donors',
      value: '38 (Sample)',
      note: 'Demo metric',
      icon: HandHeart,
      tint: 'bg-white border-brand-border',
    },
    {
      id: 'active-receivers',
      label: 'Active Receiver Organizations',
      value: '29 (Sample)',
      note: 'Demo metric',
      icon: Building2,
      tint: 'bg-brand-sage/45 border-brand-primary/20',
    },
    {
      id: 'rescue-rate',
      label: 'Food Rescue Success Rate',
      value: '81% (Sample)',
      note: 'Demo metric',
      icon: TrendingUp,
      tint: 'bg-brand-yellow/45 border-brand-yellow',
    },
    {
      id: 'beneficiaries',
      label: 'Total Beneficiaries Served',
      value: '1,690 (Sample)',
      note: 'Demo metric',
      icon: Users,
      tint: 'bg-brand-cream/85 border-brand-border',
    },
  ],
  '30d': [
    {
      id: 'food-kg',
      label: 'Total Food Donated (kg)',
      value: '320 kg (Sample)',
      note: 'Demo metric',
      icon: Scale,
      tint: 'bg-brand-cream border-brand-border',
    },
    {
      id: 'handovers',
      label: 'Successful Handovers',
      value: '16 (Sample)',
      note: 'Demo metric',
      icon: CheckCircle2,
      tint: 'bg-brand-sage/55 border-brand-primary/20',
    },
    {
      id: 'active-donors',
      label: 'Active Donors',
      value: '24 (Sample)',
      note: 'Demo metric',
      icon: HandHeart,
      tint: 'bg-white border-brand-border',
    },
    {
      id: 'active-receivers',
      label: 'Active Receiver Organizations',
      value: '21 (Sample)',
      note: 'Demo metric',
      icon: Building2,
      tint: 'bg-brand-sage/45 border-brand-primary/20',
    },
    {
      id: 'rescue-rate',
      label: 'Food Rescue Success Rate',
      value: '84% (Sample)',
      note: 'Demo metric',
      icon: TrendingUp,
      tint: 'bg-brand-yellow/45 border-brand-yellow',
    },
    {
      id: 'beneficiaries',
      label: 'Total Beneficiaries Served',
      value: '640 (Sample)',
      note: 'Demo metric',
      icon: Users,
      tint: 'bg-brand-cream/85 border-brand-border',
    },
  ],
}

/**
 * Sample 6-month food donation trend points (count and rescued weight in kg).
 */
export const DEMO_MONTHLY_DONATION_TRENDS = [
  { month: 'Jul', donations: 11, weightKg: 165 },
  { month: 'Aug', donations: 14, weightKg: 205 },
  { month: 'Sep', donations: 13, weightKg: 195 },
  { month: 'Oct', donations: 18, weightKg: 265 },
  { month: 'Nov', donations: 19, weightKg: 270 },
  { month: 'Dec', donations: 21, weightKg: 320 },
]

/**
 * Sample donation status distribution slices for the Donut chart.
 */
export const DEMO_DONATION_STATUS_DISTRIBUTION = [
  {
    id: 'completed',
    label: 'Completed',
    count: 68,
    color: '#15803D',
    badgeClass: 'bg-[#15803D]',
  },
  {
    id: 'available',
    label: 'Available',
    count: 11,
    color: '#22C55E',
    badgeClass: 'bg-[#22C55E]',
  },
  {
    id: 'reserved',
    label: 'Reserved / Scheduled',
    count: 8,
    color: '#F59E0B',
    badgeClass: 'bg-[#F59E0B]',
  },
  {
    id: 'expired',
    label: 'Expired',
    count: 5,
    color: '#D97706',
    badgeClass: 'bg-amber-600',
  },
  {
    id: 'cancelled',
    label: 'Cancelled',
    count: 4,
    color: '#94A3B8',
    badgeClass: 'bg-slate-400',
  },
]

/**
 * Sample food category breakdown (demo values).
 */
export const DEMO_CATEGORY_DISTRIBUTION = [
  { category: 'Cooked Meals', weightKg: 610, sharePct: 43 },
  { category: 'Fruits & Vegetables', weightKg: 340, sharePct: 24 },
  { category: 'Bakery', weightKg: 225, sharePct: 16 },
  { category: 'Packaged Food', weightKg: 160, sharePct: 11 },
  { category: 'Dairy & Others', weightKg: 85, sharePct: 6 },
]
