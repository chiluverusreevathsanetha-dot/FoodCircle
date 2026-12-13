import donorFoodImg from '../assets/donor-surplus-food.jpg'
import foodBakeryImg from '../assets/food-bakery.jpg'
import foodMealsImg from '../assets/food-meals.jpg'
import foodProduceImg from '../assets/food-produce.jpg'
import heroFoodImg from '../assets/hero-food-rescue.jpg'

export const DONATION_STATUS_OPTIONS = [
  'Available',
  'Partially Reserved',
  'Fully Reserved',
  'Completed',
  'Expired',
  'Cancelled',
]

export const STATUS_BADGE_VARIANT = {
  Available: 'primary',
  'Partially Reserved': 'warning',
  'Fully Reserved': 'success',
  Completed: 'success',
  Expired: 'neutral',
  Cancelled: 'danger',
}

/**
 * Clearly labelled sample donations dataset for the My Donations frontend demo view.
 */
export const DEMO_DONOR_DONATIONS = [
  {
    id: 'don-101',
    foodName: 'Surplus Vegetarian Rice & Curry Packs',
    category: 'Cooked Meals',
    description:
      'Freshly packed vegetarian lunch boxes with steamed rice, lentil curry, and sautéed greens sealed in food-grade containers.',
    availableQuantity: 25,
    totalQuantity: 25,
    quantityUnit: 'Meals',
    pickupLocation: 'Indiranagar 12th Main (Approx. area)',
    pickupTime: 'Today, 6:30 PM – 8:30 PM',
    createdAt: '2026-12-13T15:30:00',
    status: 'Available',
    dietaryType: 'Vegetarian',
    storageConditions: 'Hot / Insulated Container',
    transportationPreference: 'Receiver will collect',
    image: foodMealsImg,
    alt: 'Packed vegetarian rice bowls with roasted vegetables',
  },
  {
    id: 'don-102',
    foodName: 'Evening Bakery Bread & Croissant Basket',
    category: 'Bakery',
    description:
      'Unsold same-day sourdough loaves, multigrain rolls, and butter croissants stored in clean covered crates.',
    availableQuantity: 8,
    totalQuantity: 18,
    quantityUnit: 'Packets',
    pickupLocation: 'Koramangala 4th Block (Approx. area)',
    pickupTime: 'Today, 7:00 PM – 9:00 PM',
    createdAt: '2026-12-13T13:15:00',
    status: 'Partially Reserved',
    dietaryType: 'Vegetarian',
    storageConditions: 'Room Temperature (Sealed & Dry)',
    transportationPreference: 'Decide later',
    image: foodBakeryImg,
    alt: 'Assorted sourdough bread and pastries in a woven basket',
  },
  {
    id: 'don-103',
    foodName: 'Fresh Seasonal Fruits & Leafy Greens',
    category: 'Fruits',
    description:
      'Ripe mangoes, apples, oranges, and fresh greens sorted into clean ventilated crates for community kitchens.',
    availableQuantity: 0,
    totalQuantity: 14,
    quantityUnit: 'Kg',
    pickupLocation: 'Jayanagar 3rd Block (Approx. area)',
    pickupTime: 'Today, 5:30 PM – 7:30 PM',
    createdAt: '2026-12-13T10:45:00',
    status: 'Fully Reserved',
    dietaryType: 'Vegetarian',
    storageConditions: 'Refrigerated (0°C – 4°C)',
    transportationPreference: 'Donor will deliver',
    image: foodProduceImg,
    alt: 'Fresh seasonal fruits and leafy greens in market crates',
  },
  {
    id: 'don-104',
    foodName: 'Event Salad Bowls & Grain Trays',
    category: 'Packaged Food',
    description:
      'Sealed individual salad bowls and grain trays leftover from a daytime workshop; handover confirmed with local shelter.',
    availableQuantity: 0,
    totalQuantity: 30,
    quantityUnit: 'Meals',
    pickupLocation: 'HSR Layout Sector 2 (Approx. area)',
    pickupTime: 'Yesterday, 7:00 PM – 8:30 PM',
    createdAt: '2026-12-12T16:00:00',
    status: 'Completed',
    dietaryType: 'Vegetarian',
    storageConditions: 'Refrigerated (0°C – 4°C)',
    transportationPreference: 'Receiver will collect',
    image: donorFoodImg,
    alt: 'Sealed salad bowls and grain trays prepared for community handover',
  },
  {
    id: 'don-105',
    foodName: 'Freshly Prepared Mixed Vegetable Crates',
    category: 'Vegetables',
    description:
      'Assorted fresh vegetables and herbs from morning prep; pickup window elapsed before reservation completed.',
    availableQuantity: 10,
    totalQuantity: 10,
    quantityUnit: 'Kg',
    pickupLocation: 'Malleshwaram 8th Cross (Approx. area)',
    pickupTime: 'Dec 11, 2:00 PM – 4:00 PM',
    createdAt: '2026-12-11T10:00:00',
    status: 'Expired',
    dietaryType: 'Vegetarian',
    storageConditions: 'Room Temperature (Sealed & Dry)',
    transportationPreference: 'Receiver will collect',
    image: heroFoodImg,
    alt: 'Reusable crates with fresh vegetables and prepared meals',
  },
  {
    id: 'don-106',
    foodName: 'Cooked Dal & Chapati Dinner Batch',
    category: 'Cooked Meals',
    description:
      'Home-style chapati and lentil meal batch; cancelled by donor due to schedule change before pickup.',
    availableQuantity: 0,
    totalQuantity: 20,
    quantityUnit: 'Meals',
    pickupLocation: 'JP Nagar Phase 2 (Approx. area)',
    pickupTime: 'Dec 10, 7:30 PM – 9:00 PM',
    createdAt: '2026-12-10T17:20:00',
    status: 'Cancelled',
    dietaryType: 'Vegetarian',
    storageConditions: 'Hot / Insulated Container',
    transportationPreference: 'Decide later',
    image: foodMealsImg,
    alt: 'Packed vegetarian dinner bowls and flatbread',
  },
]
