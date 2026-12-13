export const FOOD_CATEGORY_OPTIONS = [
  { value: 'Cooked Meals', label: 'Cooked Meals' },
  { value: 'Fruits', label: 'Fruits' },
  { value: 'Vegetables', label: 'Vegetables' },
  { value: 'Bakery', label: 'Bakery' },
  { value: 'Dairy', label: 'Dairy' },
  { value: 'Packaged Food', label: 'Packaged Food' },
  { value: 'Other', label: 'Other' },
]

export const QUANTITY_UNIT_OPTIONS = [
  { value: 'Meals', label: 'Meals' },
  { value: 'Kg', label: 'Kg' },
  { value: 'Litres', label: 'Litres' },
  { value: 'Packets', label: 'Packets' },
]

export const STORAGE_CONDITION_OPTIONS = [
  { value: 'Hot / Insulated Container', label: 'Hot / Insulated Container' },
  { value: 'Refrigerated (0°C – 4°C)', label: 'Refrigerated (0°C – 4°C)' },
  { value: 'Room Temperature (Sealed & Dry)', label: 'Room Temperature (Sealed & Dry)' },
  { value: 'Frozen (-18°C or below)', label: 'Frozen (-18°C or below)' },
]

export const DIETARY_TYPE_OPTIONS = [
  { value: 'Vegetarian', label: 'Vegetarian' },
  { value: 'Non-Vegetarian', label: 'Non-Vegetarian' },
]

export const TRANSPORT_PREFERENCE_OPTIONS = [
  {
    value: 'Donor will deliver',
    label: 'Donor will deliver',
    hint: 'You can drop off the food at the matched receiver location.',
  },
  {
    value: 'Receiver will collect',
    label: 'Receiver will collect',
    hint: 'Matched receiver or volunteer will pick up from your address.',
  },
  {
    value: 'Decide later',
    label: 'Decide later',
    hint: 'Coordinate transport together once a receiver request is accepted.',
  },
]

export const CONTACT_PREFERENCE_OPTIONS = [
  { value: 'In-app coordination', label: 'In-app coordination & notifications' },
  { value: 'Phone call', label: 'Phone call during pickup window' },
  { value: 'Messaging', label: 'Text / messaging update' },
  { value: 'Email', label: 'Registered email updates' },
]

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024
export const MAX_DONATION_IMAGES = 4
