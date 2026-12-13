import { CheckCircle2, Clock, Inbox, Package } from 'lucide-react'

/**
 * Clearly labelled sample summary cards for the Donor Dashboard UI layout.
 */
export const DONOR_SUMMARY_CARDS = [
  {
    id: 'total-donations',
    label: 'Total Donations',
    value: '24',
    note: 'Sample data',
    icon: Package,
    tint: 'bg-brand-cream border-brand-border',
  },
  {
    id: 'active-donations',
    label: 'Active Donations',
    value: '4',
    note: 'Sample data',
    icon: Clock,
    tint: 'bg-brand-sage/60 border-brand-primary/20',
  },
  {
    id: 'requests-received',
    label: 'Requests Received',
    value: '11',
    note: 'Sample data',
    icon: Inbox,
    tint: 'bg-brand-yellow/45 border-brand-forest/15',
  },
  {
    id: 'successful-handovers',
    label: 'Successful Handovers',
    value: '19',
    note: 'Sample data',
    icon: CheckCircle2,
    tint: 'bg-white border-brand-border',
  },
]
