import donorFoodImg from '../assets/donor-surplus-food.jpg'
import foodBakeryImg from '../assets/food-bakery.jpg'
import foodDairyImg from '../assets/food-dairy.jpg'
import foodMealsImg from '../assets/food-meals.jpg'
import foodProduceImg from '../assets/food-produce.jpg'
import {
  createRelativeDemoDate,
  formatDemoDateTimeLabel,
} from '../utils/donationExpiry.js'

const DEMO_REFERENCE_MS = Date.now()

function buildDemoTiming({
  preparedHoursOffset,
  safetyHoursOffset = 0,
  safetyDaysOffset = 0,
  createdHoursOffset,
}) {
  const prepDate = createRelativeDemoDate({
    hoursFromNow: preparedHoursOffset,
    referenceMs: DEMO_REFERENCE_MS,
  })
  const safetyDate = createRelativeDemoDate({
    hoursFromNow: safetyHoursOffset,
    daysFromNow: safetyDaysOffset,
    referenceMs: DEMO_REFERENCE_MS,
  })
  const createdDate = createRelativeDemoDate({
    hoursFromNow: createdHoursOffset,
    referenceMs: DEMO_REFERENCE_MS,
  })

  return {
    preparationDate: formatDemoDateTimeLabel(prepDate),
    safetyDeadline: formatDemoDateTimeLabel(safetyDate),
    safetyDeadlineIso: safetyDate.toISOString(),
    createdAt: createdDate.toISOString(),
  }
}

/**
 * Clearly labelled demo food donations for Receiver Discovery.
 * Only safe, active, non-expired donations appear; no exact addresses or phone numbers are included.
 * Deadlines are anchored dynamically relative to current browser time so demo listings remain
 * valid regardless of calendar date while keeping expired sample listings strictly in the past.
 */
export const DEMO_AVAILABLE_DONATIONS = [
  {
    id: 'find-501',
    foodName: 'Surplus Vegetarian Rice & Curry Packs',
    category: 'Cooked Meals',
    description:
      'Freshly cooked vegetarian rice bowls with lentil curry and sautéed vegetables packed in sealed food-grade containers.',
    ingredients: 'Basmati rice, yellow lentils, carrots, beans, mild Indian spices.',
    allergens: 'None known (prepared in a kitchen that also handles dairy).',
    storageConditions: 'Hot / Insulated Container',
    dietaryType: 'Vegetarian',
    availableQuantity: 25,
    quantityUnit: 'Meals',
    approximateLocation: 'Indiranagar · Approx. area (Demo)',
    distanceKm: 1.2,
    pickupAvailability: 'Today, 6:30 PM – 8:30 PM',
    pickupWindowTag: 'Today Evening',
    pickupSortMinutes: 18 * 60 + 30,
    ...buildDemoTiming({
      preparedHoursOffset: -3,
      safetyHoursOffset: 6,
      createdHoursOffset: -2,
    }),
    donorName: 'GreenLeaf Kitchen (Demo)',
    donorType: 'Restaurant',
    transportationPreference: 'Receiver will collect',
    availabilityStatus: 'Available',
    isSafeAndActive: true,
    image: foodMealsImg,
    alt: 'Packed vegetarian rice and roasted vegetable meal boxes',
  },
  {
    id: 'find-502',
    foodName: 'Evening Bakery Bread & Croissant Basket',
    category: 'Bakery',
    description:
      'Same-day sourdough loaves, multigrain buns, and butter croissants neatly stored in covered bakery trays.',
    ingredients: 'Wheat flour, yeast, butter, sesame seeds, salt.',
    allergens: 'Gluten, Dairy, Sesame.',
    storageConditions: 'Room Temperature (Sealed & Dry)',
    dietaryType: 'Vegetarian',
    availableQuantity: 18,
    quantityUnit: 'Packets',
    approximateLocation: 'Koramangala · Approx. area (Demo)',
    distanceKm: 2.1,
    pickupAvailability: 'Today, 7:00 PM – 9:00 PM',
    pickupWindowTag: 'Today Evening',
    pickupSortMinutes: 19 * 60,
    ...buildDemoTiming({
      preparedHoursOffset: -8,
      safetyHoursOffset: 18,
      createdHoursOffset: -3,
    }),
    donorName: 'Morning Hearth Bakery (Demo)',
    donorType: 'Bakery',
    transportationPreference: 'Decide later',
    availabilityStatus: 'Available',
    isSafeAndActive: true,
    image: foodBakeryImg,
    alt: 'Golden croissants and sourdough loaves in a bakery basket',
  },
  {
    id: 'find-503',
    foodName: 'Fresh Seasonal Fruits & Leafy Greens',
    category: 'Fruits',
    description:
      'Ripe mangoes, apples, oranges, and washed leafy greens packed in ventilated produce crates.',
    ingredients: 'Fresh mangoes, apples, oranges, spinach.',
    allergens: 'None.',
    storageConditions: 'Refrigerated (0°C – 4°C)',
    dietaryType: 'Vegetarian',
    availableQuantity: 14,
    quantityUnit: 'Kg',
    approximateLocation: 'Jayanagar · Approx. area (Demo)',
    distanceKm: 1.6,
    pickupAvailability: 'Today, 5:30 PM – 7:30 PM',
    pickupWindowTag: 'Today Evening',
    pickupSortMinutes: 17 * 60 + 30,
    ...buildDemoTiming({
      preparedHoursOffset: -6,
      safetyHoursOffset: 28,
      createdHoursOffset: -4,
    }),
    donorName: 'Harvest Corner Market (Demo)',
    donorType: 'Other',
    transportationPreference: 'Donor will deliver',
    availabilityStatus: 'Available',
    isSafeAndActive: true,
    image: foodProduceImg,
    alt: 'Fresh mangoes, apples, oranges, and greens in crates',
  },
  {
    id: 'find-504',
    foodName: 'Hostel Chicken Biryani & Raita Portions',
    category: 'Cooked Meals',
    description:
      'Extra freshly prepared dinner portions of spiced chicken biryani with sealed cups of cucumber raita.',
    ingredients: 'Basmati rice, chicken, yogurt, herbs, mild whole spices.',
    allergens: 'Dairy.',
    storageConditions: 'Hot / Insulated Container',
    dietaryType: 'Non-Vegetarian',
    availableQuantity: 30,
    quantityUnit: 'Meals',
    approximateLocation: 'HSR Layout · Approx. area (Demo)',
    distanceKm: 4.4,
    pickupAvailability: 'Today, 8:00 PM – 9:15 PM',
    pickupWindowTag: 'Today Evening',
    pickupSortMinutes: 20 * 60,
    ...buildDemoTiming({
      preparedHoursOffset: -2,
      safetyHoursOffset: 7,
      createdHoursOffset: -1,
    }),
    donorName: 'Oakridge Student Hostel (Demo)',
    donorType: 'Hostel',
    transportationPreference: 'Receiver will collect',
    availabilityStatus: 'Available',
    isSafeAndActive: true,
    image: donorFoodImg,
    alt: 'Sealed catering meal trays prepared for pickup',
  },
  {
    id: 'find-505',
    foodName: 'Surplus Milk & Fresh Curd Pouches',
    category: 'Dairy',
    description:
      'Unopened refrigerated pasteurized milk and curd pouches from an event catering kitchen.',
    ingredients: 'Pasteurized toned milk, live yogurt culture.',
    allergens: 'Dairy.',
    storageConditions: 'Refrigerated (0°C – 4°C)',
    dietaryType: 'Vegetarian',
    availableQuantity: 10,
    quantityUnit: 'Litres',
    approximateLocation: 'Ulsoor · Approx. area (Demo)',
    distanceKm: 3.2,
    pickupAvailability: 'Tomorrow, 9:00 AM – 11:30 AM',
    pickupWindowTag: 'Morning',
    pickupSortMinutes: 9 * 60,
    ...buildDemoTiming({
      preparedHoursOffset: -5,
      safetyHoursOffset: 20,
      createdHoursOffset: -6,
    }),
    donorName: 'Courtyard Events Catering (Demo)',
    donorType: 'Event Organizer',
    transportationPreference: 'Receiver will collect',
    availabilityStatus: 'Limited Portions',
    isSafeAndActive: true,
    image: foodDairyImg,
    alt: 'Sealed glass milk bottles and chilled yogurt tubs neatly arranged in a wooden crate',
  },
  {
    id: 'find-506',
    foodName: 'Sealed Dry Grains & Biscuit Packets',
    category: 'Packaged Food',
    description:
      'Unopened sealed dry food packets and wholegrain biscuits with intact manufacturer packaging.',
    ingredients: 'Whole wheat flour, rolled oats, sugar, vegetable oil.',
    allergens: 'Gluten.',
    storageConditions: 'Room Temperature (Sealed & Dry)',
    dietaryType: 'Vegetarian',
    availableQuantity: 40,
    quantityUnit: 'Packets',
    approximateLocation: 'Malleshwaram · Approx. area (Demo)',
    distanceKm: 6.8,
    pickupAvailability: 'Tomorrow, 10:00 AM – 2:00 PM',
    pickupWindowTag: 'Morning',
    pickupSortMinutes: 10 * 60,
    ...buildDemoTiming({
      preparedHoursOffset: -48,
      safetyDaysOffset: 5,
      createdHoursOffset: -30,
    }),
    donorName: 'Garden City Hotel (Demo)',
    donorType: 'Hotel',
    transportationPreference: 'Donor will deliver',
    availabilityStatus: 'Available',
    isSafeAndActive: true,
    image: donorFoodImg,
    alt: 'Packaged surplus food items ready for community sharing',
  },
]

/**
 * Sample saved donation that has expired/become unavailable so Saved Donations can demonstrate status updates and safety guards.
 */
export const DEMO_UNAVAILABLE_SAVED_DONATIONS = [
  {
    id: 'find-507',
    foodName: 'Morning Vegetable Pulao Batch',
    category: 'Cooked Meals',
    description:
      'Surplus lunch pulao batch whose food safety deadline has passed. Kept here to demonstrate unavailable status handling in Saved Donations.',
    ingredients: 'Rice, mixed vegetables, mild spices.',
    allergens: 'None known.',
    storageConditions: 'Hot / Insulated Container',
    dietaryType: 'Vegetarian',
    availableQuantity: 0,
    quantityUnit: 'Meals',
    approximateLocation: 'Domlur · Approx. area (Demo)',
    distanceKm: 2.6,
    pickupAvailability: 'Yesterday, 1:00 PM – 3:00 PM',
    ...buildDemoTiming({
      preparedHoursOffset: -28,
      safetyHoursOffset: -20,
      createdHoursOffset: -27,
    }),
    donorName: 'Lotus Community Cafe (Demo)',
    donorType: 'Restaurant',
    transportationPreference: 'Receiver will collect',
    availabilityStatus: 'Expired',
    unavailableReason: 'Food safety deadline has passed.',
    isSafeAndActive: false,
    image: foodMealsImg,
    alt: 'Prepared vegetable rice meal container',
  },
]

export const ALL_DEMO_DONATION_RECORDS = [
  ...DEMO_AVAILABLE_DONATIONS,
  ...DEMO_UNAVAILABLE_SAVED_DONATIONS,
]
