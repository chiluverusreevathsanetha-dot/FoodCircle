import { CheckCircle2, ClipboardList, MapPin, Truck } from 'lucide-react'

/**
 * Clearly labelled sample summary cards for the Receiver Dashboard UI layout.
 */
export const RECEIVER_SUMMARY_CARDS = [
  {
    id: 'available-nearby',
    label: 'Available Nearby Donations',
    value: '14',
    note: 'Sample data',
    icon: MapPin,
    tint: 'bg-brand-cream border-brand-border',
  },
  {
    id: 'active-requests',
    label: 'Active Requests',
    value: '3',
    note: 'Sample data',
    icon: ClipboardList,
    tint: 'bg-brand-sage/60 border-brand-primary/20',
  },
  {
    id: 'confirmed-pickups',
    label: 'Confirmed Pickups',
    value: '2',
    note: 'Sample data',
    icon: Truck,
    tint: 'bg-brand-yellow/45 border-brand-forest/15',
  },
  {
    id: 'completed-handovers',
    label: 'Completed Handovers',
    value: '28',
    note: 'Sample data',
    icon: CheckCircle2,
    tint: 'bg-white border-brand-border',
  },
]
