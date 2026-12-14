export const ORGANIZATION_TYPE_OPTIONS = [
  { value: 'Orphanage', label: 'Orphanage' },
  { value: 'Old-age Home', label: 'Old-age Home' },
  { value: 'NGO', label: 'NGO' },
  { value: 'Community Food Centre', label: 'Community Food Centre' },
  { value: 'Shelter', label: 'Shelter' },
  { value: 'Other', label: 'Other' },
]

export const RECEIVER_DIETARY_PREFERENCES = [
  { value: 'Vegetarian', label: 'Vegetarian' },
  { value: 'Non-Vegetarian', label: 'Non-Vegetarian' },
  { value: 'Vegan', label: 'Vegan' },
  { value: 'No Preference', label: 'No Preference' },
]

export const DIETARY_RESTRICTION_OPTIONS = [
  { value: 'No nuts', label: 'No nuts' },
  { value: 'No dairy', label: 'No dairy' },
  { value: 'No gluten', label: 'No gluten' },
]

export const MAX_DISTANCE_OPTIONS = [
  { value: '2', label: 'Up to 2 km (Demo radius)' },
  { value: '5', label: 'Up to 5 km (Demo radius)' },
  { value: '10', label: 'Up to 10 km (Demo radius)' },
  { value: '15', label: 'Up to 15 km (Demo radius)' },
  { value: '25', label: 'Up to 25 km (Demo radius)' },
]

export const TRANSPORT_CAPABILITY_OPTIONS = [
  {
    value: 'Organization can collect food',
    label: 'Organization can collect food',
    hint: 'Volunteers or staff can travel to pick up food donations.',
  },
  {
    value: 'Organization needs donor delivery',
    label: 'Organization needs donor delivery',
    hint: 'Prefer donations where the donor or volunteer can deliver.',
  },
  {
    value: 'Either arrangement works',
    label: 'Either arrangement works',
    hint: 'Flexible based on donation location and timing.',
  },
]

/**
 * Clearly labelled initial demo values for Receiver Food Requirements.
 */
export const INITIAL_RECEIVER_REQUIREMENTS = {
  organizationName: 'Asha Kiran Children’s Home (Demo)',
  organizationType: 'Orphanage',
  peopleServed: '45',
  organizationLocation: 'Ulsoor, Bengaluru (Approx. area)',
  foodPreferences: ['Cooked Meals', 'Fruits', 'Bakery'],
  dietaryPreferences: ['Vegetarian'],
  dietaryRestrictions: ['No nuts'],
  otherRestrictions: '',
  minQuantity: '10',
  preferredQuantity: '25',
  quantityUnit: 'Meals',
  maxDistanceKm: '5',
  preferredPickupTime: '5:30 PM – 8:30 PM',
  transportationCapability: 'Organization can collect food',
  specialRequirements: 'Mildly spiced meals suitable for children aged 6–15.',
  additionalNotes: 'We bring clean insulated containers during pickup.',
}
