export const DONOR_TYPE_OPTIONS = [
  { value: 'Restaurant', label: 'Restaurant' },
  { value: 'Hotel', label: 'Hotel' },
  { value: 'Hostel', label: 'Hostel' },
  { value: 'Bakery', label: 'Bakery' },
  { value: 'Household', label: 'Household' },
  { value: 'Event Organizer', label: 'Event Organizer' },
  { value: 'Other', label: 'Other' },
]

export const DONOR_PICKUP_PREFERENCES = [
  { value: 'Receiver will collect', label: 'Receiver will collect' },
  { value: 'Donor will deliver', label: 'Donor will deliver' },
  { value: 'Decide later', label: 'Decide later per donation' },
]

export const DONOR_NOTIFICATION_OPTIONS = [
  {
    key: 'incomingRequests',
    label: 'Incoming receiver requests',
    description: 'Notify when an organization requests your surplus food.',
  },
  {
    key: 'pickupReminders',
    label: 'Pickup schedule reminders',
    description: 'Notify when a scheduled collection window is approaching.',
  },
  {
    key: 'handoverConfirmations',
    label: 'Handover confirmations',
    description: 'Notify when a food handover is completed.',
  },
  {
    key: 'safetyDeadlines',
    label: 'Food safety deadline alerts',
    description: 'Notify before an active donation reaches its safety deadline.',
  },
]

/**
 * Clearly labelled demo profile values for the Donor Profile & Settings page.
 */
export const INITIAL_DONOR_PROFILE = {
  fullName: 'Ananya Sharma (Demo)',
  email: 'donor-demo@foodcircle.example',
  phone: '+91 98000 00000',
  donorType: 'Restaurant',
  organizationName: 'GreenLeaf Kitchen (Demo)',
  shortDescription:
    'Neighborhood kitchen sharing freshly prepared vegetarian surplus meals after lunch and dinner service.',
  state: 'Karnataka',
  city: 'Bengaluru',
  area: 'Indiranagar',
  fullAddress: '12th Main Road, HAL 2nd Stage, Indiranagar (Demo Address)',
  pinCode: '560038',
  preferredCategories: ['Cooked Meals', 'Bakery', 'Vegetables'],
  preferredPickupArrangement: 'Receiver will collect',
  notifications: {
    incomingRequests: true,
    pickupReminders: true,
    handoverConfirmations: true,
    safetyDeadlines: true,
  },
  emailVerifiedDemo: false,
  accountType: 'Food Donor',
}
