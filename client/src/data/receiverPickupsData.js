import donorFoodImg from '../assets/donor-surplus-food.jpg'
import foodBakeryImg from '../assets/food-bakery.jpg'
import foodMealsImg from '../assets/food-meals.jpg'
import foodProduceImg from '../assets/food-produce.jpg'

export const RECEIVER_PICKUP_STATUS_OPTIONS = [
  'Scheduled',
  'Confirmed',
  'Ready for Pickup',
  'In Progress',
  'Completed',
  'Cancelled',
]

export const RECEIVER_PICKUP_STATUS_VARIANT = {
  Scheduled: 'info',
  Confirmed: 'primary',
  'Ready for Pickup': 'warning',
  'In Progress': 'warning',
  Completed: 'success',
  Cancelled: 'danger',
}

export const PICKUP_ISSUE_TYPE_OPTIONS = [
  { value: 'Pickup delayed', label: 'Pickup schedule delayed' },
  { value: 'Location difficulty', label: 'Difficulty locating pickup point' },
  { value: 'Quantity mismatch', label: 'Allocated quantity discrepancy' },
  { value: 'Food quality concern', label: 'Food condition or packaging concern' },
  { value: 'Other', label: 'Other collection issue' },
]

/**
 * Clearly labelled demo pickups representing Accepted & Allocated requests only.
 * Donor transportation arrangement is read-only.
 */
export const DEMO_RECEIVER_PICKUPS = [
  {
    id: 'rpck-701',
    requestId: 'rreq-602',
    requestStatus: 'Accepted',
    donationName: 'Evening Bakery Bread & Croissant Basket',
    category: 'Bakery',
    description:
      'Same-day sourdough loaves, multigrain buns, and butter croissants packed in clean covered trays.',
    donorName: 'Morning Hearth Bakery (Demo Donor)',
    donorType: 'Bakery',
    allocatedQuantity: 10,
    quantityUnit: 'Packets',
    pickupLocation: 'Koramangala 4th Block (Approx. area)',
    pickupSchedule: 'Today, Dec 14 · 7:15 PM – 8:15 PM',
    transportationArrangement: 'Receiver will collect',
    handoverInstructions:
      'Collect from the side bakery counter; please bring reusable crates.',
    status: 'Scheduled',
    image: foodBakeryImg,
    alt: 'Fresh croissants and sourdough loaves in a bakery basket',
  },
  {
    id: 'rpck-702',
    requestId: 'rreq-603',
    requestStatus: 'Accepted',
    donationName: 'Fresh Seasonal Fruits & Leafy Greens',
    category: 'Fruits',
    description:
      'Ripe mangoes, apples, oranges, and fresh greens arranged in ventilated crates.',
    donorName: 'Harvest Corner Market (Demo Donor)',
    donorType: 'Other',
    allocatedQuantity: 8,
    quantityUnit: 'Kg',
    pickupLocation: 'Jayanagar 3rd Block (Approx. area)',
    pickupSchedule: 'Today, Dec 14 · 6:00 PM – 7:00 PM',
    transportationArrangement: 'Donor will deliver',
    handoverInstructions:
      'Donor volunteer will drop off crates at your main community gate.',
    status: 'Confirmed',
    image: foodProduceImg,
    alt: 'Fresh mangoes, apples, oranges, and leafy greens in crates',
  },
  {
    id: 'rpck-703',
    requestId: 'rreq-607',
    requestStatus: 'Accepted',
    donationName: 'Surplus Vegetarian Rice & Curry Packs',
    category: 'Cooked Meals',
    description:
      'Warm vegetarian rice bowls with lentil curry packed in insulated containers.',
    donorName: 'GreenLeaf Kitchen (Demo Donor)',
    donorType: 'Restaurant',
    allocatedQuantity: 15,
    quantityUnit: 'Meals',
    pickupLocation: 'Indiranagar 12th Main (Approx. area)',
    pickupSchedule: 'Today, Dec 14 · 6:30 PM – 7:30 PM',
    transportationArrangement: 'Receiver will collect',
    handoverInstructions:
      'Boxes are sealed and labeled at the reception desk for quick pickup.',
    status: 'Ready for Pickup',
    image: foodMealsImg,
    alt: 'Packed vegetarian rice and curry meal boxes',
  },
  {
    id: 'rpck-704',
    requestId: 'rreq-608',
    requestStatus: 'Accepted',
    donationName: 'Hostel Dinner Meal Trays',
    category: 'Cooked Meals',
    description:
      'Freshly packed dinner meal trays prepared for evening community distribution.',
    donorName: 'Oakridge Student Hostel (Demo Donor)',
    donorType: 'Hostel',
    allocatedQuantity: 22,
    quantityUnit: 'Meals',
    pickupLocation: 'HSR Layout Sector 2 (Approx. area)',
    pickupSchedule: 'Today, Dec 14 · 8:00 PM – 8:45 PM',
    transportationArrangement: 'Receiver will collect',
    handoverInstructions:
      'Volunteer courier on site; verify meal count before departing.',
    status: 'In Progress',
    image: donorFoodImg,
    alt: 'Sealed community meal trays ready for collection',
  },
  {
    id: 'rpck-705',
    requestId: 'rreq-604',
    requestStatus: 'Accepted',
    donationName: 'Event Salad Bowls & Grain Trays',
    category: 'Packaged Food',
    description:
      'Sealed individual salad bowls and grain trays from a daytime community workshop.',
    donorName: 'Courtyard Dining Hall (Demo Donor)',
    donorType: 'Event Organizer',
    allocatedQuantity: 20,
    quantityUnit: 'Meals',
    pickupLocation: 'HSR Layout Sector 2 (Approx. area)',
    pickupSchedule: 'Dec 13 · 7:00 PM – 8:00 PM',
    transportationArrangement: 'Receiver will collect',
    handoverInstructions:
      'Completed collection at courtyard gate on Dec 13.',
    status: 'Completed',
    image: donorFoodImg,
    alt: 'Sealed salad bowls and grain trays',
  },
  {
    id: 'rpck-706',
    requestId: 'rreq-609',
    requestStatus: 'Accepted',
    donationName: 'Evening Soup & Bread Portions',
    category: 'Cooked Meals',
    description:
      'Warm vegetable soup and bread rolls; pickup cancelled due to donor kitchen closure.',
    donorName: 'Bistro Corner (Demo Donor)',
    donorType: 'Restaurant',
    allocatedQuantity: 12,
    quantityUnit: 'Meals',
    pickupLocation: 'JP Nagar Phase 2 (Approx. area)',
    pickupSchedule: 'Dec 12 · 7:30 PM – 8:30 PM',
    transportationArrangement: 'Receiver will collect',
    handoverInstructions: 'Cancelled prior to pickup window.',
    status: 'Cancelled',
    image: foodMealsImg,
    alt: 'Vegetable meal bowls and bread',
  },
]
