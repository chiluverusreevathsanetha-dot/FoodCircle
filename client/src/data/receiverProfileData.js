import { INITIAL_RECEIVER_REQUIREMENTS } from './receiverRequirementsData.js'

export const RECEIVER_NOTIFICATION_OPTIONS = [
  {
    key: 'requestUpdates',
    label: 'Request approval & allocation alerts',
    description:
      'Notify when a donor accepts, partially allocates, or declines your food request.',
  },
  {
    key: 'pickupUpdates',
    label: 'Pickup readiness & schedule updates',
    description:
      'Notify when your food collection schedule is confirmed or ready for pickup.',
  },
  {
    key: 'handoverConfirmations',
    label: 'Handover completion confirmations',
    description:
      'Notify when a food handover is confirmed and recorded in your history.',
  },
  {
    key: 'nearbyDonations',
    label: 'Nearby matching donation alerts',
    description:
      'Notify when surplus food matching your organization preferences is listed nearby.',
  },
]

/**
 * Clearly labelled demo profile values for the Receiver Organization Profile & Settings page.
 */
export const INITIAL_RECEIVER_PROFILE = {
  organizationName: INITIAL_RECEIVER_REQUIREMENTS.organizationName,
  organizationType: INITIAL_RECEIVER_REQUIREMENTS.organizationType,
  contactPersonName: 'Meera Nair (Demo)',
  email: 'receiver-demo@foodcircle.example',
  phone: '+91 98111 00000',
  peopleServed: INITIAL_RECEIVER_REQUIREMENTS.peopleServed,
  organizationDescription:
    'Community residential care home supporting 45 school-age children with daily nutritious vegetarian meals.',
  state: 'Karnataka',
  city: 'Bengaluru',
  area: 'Ulsoor',
  fullAddress: '18 Cambridge Road, Ulsoor (Demo Address)',
  pinCode: '560008',
  preferredFoodCategories: [...INITIAL_RECEIVER_REQUIREMENTS.foodPreferences],
  dietaryRequirements: [...INITIAL_RECEIVER_REQUIREMENTS.dietaryPreferences],
  dietaryRestrictions: [...INITIAL_RECEIVER_REQUIREMENTS.dietaryRestrictions],
  maxPreferredDistanceKm: INITIAL_RECEIVER_REQUIREMENTS.maxDistanceKm,
  preferredPickupTime: INITIAL_RECEIVER_REQUIREMENTS.preferredPickupTime,
  transportationCapability:
    INITIAL_RECEIVER_REQUIREMENTS.transportationCapability,
  notifications: {
    requestUpdates: true,
    pickupUpdates: true,
    handoverConfirmations: true,
    nearbyDonations: true,
  },
  emailVerifiedDemo: false,
  accountRole: 'Receiver / NGO',
}
