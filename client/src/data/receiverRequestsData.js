import donorFoodImg from '../assets/donor-surplus-food.jpg'
import foodBakeryImg from '../assets/food-bakery.jpg'
import foodDairyImg from '../assets/food-dairy.jpg'
import foodMealsImg from '../assets/food-meals.jpg'
import foodProduceImg from '../assets/food-produce.jpg'

export const RECEIVER_REQUEST_STATUS_OPTIONS = [
  'Pending',
  'Accepted',
  'Partially Allocated',
  'Rejected',
  'Cancelled',
  'Completed',
]

export const RECEIVER_REQUEST_STATUS_VARIANT = {
  Pending: 'warning',
  Accepted: 'success',
  'Partially Allocated': 'primary',
  Rejected: 'danger',
  Cancelled: 'neutral',
  Completed: 'success',
}

export const CANCELLABLE_REQUEST_STATUSES = new Set([
  'Pending',
  'Accepted',
  'Partially Allocated',
])

export const PICKUP_ELIGIBLE_REQUEST_STATUSES = new Set([
  'Accepted',
  'Partially Allocated',
])

/**
 * Clearly labelled sample food requests for the Receiver My Requests demo page.
 */
export const DEMO_RECEIVER_REQUESTS = [
  {
    id: 'rreq-601',
    donationName: 'Surplus Vegetarian Rice & Curry Packs',
    category: 'Cooked Meals',
    description:
      'Freshly cooked vegetarian rice bowls with lentil curry and sautéed vegetables packed in sealed containers.',
    donorName: 'GreenLeaf Kitchen (Demo Donor)',
    donorType: 'Restaurant',
    approximateLocation: 'Indiranagar · Approx. area (Demo)',
    requestedQuantity: 15,
    allocatedQuantity: null,
    quantityUnit: 'Meals',
    beneficiaries: 30,
    preferredPickupTime: 'Today, 7:00 PM – 8:00 PM',
    submittedAt: '2026-12-14T14:20:00',
    status: 'Pending',
    transportationArrangement: 'Receiver will collect',
    additionalMessage:
      'We have insulated containers ready and can arrive on time for collection.',
    image: foodMealsImg,
    alt: 'Packed vegetarian rice bowls with roasted vegetables',
  },
  {
    id: 'rreq-602',
    donationName: 'Evening Bakery Bread & Croissant Basket',
    category: 'Bakery',
    description:
      'Same-day sourdough loaves, multigrain buns, and butter croissants stored in clean covered trays.',
    donorName: 'Morning Hearth Bakery (Demo Donor)',
    donorType: 'Bakery',
    approximateLocation: 'Koramangala · Approx. area (Demo)',
    requestedQuantity: 10,
    allocatedQuantity: 10,
    quantityUnit: 'Packets',
    beneficiaries: 25,
    preferredPickupTime: 'Today, 7:15 PM – 8:15 PM',
    submittedAt: '2026-12-14T12:10:00',
    status: 'Accepted',
    transportationArrangement: 'Receiver will collect',
    additionalMessage:
      'Our volunteer team will pick up the loaves for morning breakfast distribution.',
    image: foodBakeryImg,
    alt: 'Fresh croissants and sourdough bread in a woven bakery basket',
  },
  {
    id: 'rreq-603',
    donationName: 'Fresh Seasonal Fruits & Leafy Greens',
    category: 'Fruits',
    description:
      'Ripe mangoes, apples, oranges, and fresh greens arranged in ventilated crates.',
    donorName: 'Harvest Corner Market (Demo Donor)',
    donorType: 'Other',
    approximateLocation: 'Jayanagar · Approx. area (Demo)',
    requestedQuantity: 14,
    allocatedQuantity: 8,
    quantityUnit: 'Kg',
    beneficiaries: 40,
    preferredPickupTime: 'Today, 6:00 PM – 7:00 PM',
    submittedAt: '2026-12-14T10:30:00',
    status: 'Partially Allocated',
    transportationArrangement: 'Donor will deliver',
    additionalMessage:
      'Thank you for splitting the crates—8 kg will still support our evening nutrition drive.',
    image: foodProduceImg,
    alt: 'Fresh fruits and leafy greens in woven market crates',
  },
  {
    id: 'rreq-604',
    donationName: 'Event Salad Bowls & Grain Trays',
    category: 'Packaged Food',
    description:
      'Sealed individual salad bowls and grain trays from a daytime community workshop.',
    donorName: 'Courtyard Dining Hall (Demo Donor)',
    donorType: 'Event Organizer',
    approximateLocation: 'HSR Layout · Approx. area (Demo)',
    requestedQuantity: 20,
    allocatedQuantity: 20,
    quantityUnit: 'Meals',
    beneficiaries: 20,
    preferredPickupTime: 'Dec 13, 7:00 PM – 8:00 PM',
    submittedAt: '2026-12-13T15:00:00',
    status: 'Completed',
    transportationArrangement: 'Receiver will collect',
    additionalMessage:
      'Handover confirmed and meals served to residents on Dec 13.',
    image: donorFoodImg,
    alt: 'Sealed salad bowls and grain trays',
  },
  {
    id: 'rreq-605',
    donationName: 'Surplus Milk & Fresh Curd Pouches',
    category: 'Dairy',
    description:
      'Refrigerated unopened milk and curd pouches from an event catering kitchen.',
    donorName: 'Oakridge Events Kitchen (Demo Donor)',
    donorType: 'Event Organizer',
    approximateLocation: 'Ulsoor · Approx. area (Demo)',
    requestedQuantity: 10,
    allocatedQuantity: null,
    quantityUnit: 'Litres',
    beneficiaries: 35,
    preferredPickupTime: 'Dec 13, 9:30 AM – 10:30 AM',
    submittedAt: '2026-12-12T19:15:00',
    status: 'Rejected',
    transportationArrangement: 'Receiver will collect',
    additionalMessage:
      'Donor allocated the batch to a closer care home within walking distance.',
    image: foodDairyImg,
    alt: 'Sealed glass milk bottles and chilled yogurt tubs in a wooden crate',
  },
  {
    id: 'rreq-606',
    donationName: 'Morning Bakery Buns & Rolls',
    category: 'Bakery',
    description:
      'Freshly baked rolls and tea buns packed for same-day community distribution.',
    donorName: 'Garden City Hotel (Demo Donor)',
    donorType: 'Hotel',
    approximateLocation: 'Malleshwaram · Approx. area (Demo)',
    requestedQuantity: 12,
    allocatedQuantity: null,
    quantityUnit: 'Packets',
    beneficiaries: 24,
    preferredPickupTime: 'Dec 12, 5:00 PM – 6:00 PM',
    submittedAt: '2026-12-12T11:45:00',
    status: 'Cancelled',
    transportationArrangement: 'Donor will deliver',
    additionalMessage:
      'Cancelled in demo preview because our evening meal needs were already met.',
    image: foodBakeryImg,
    alt: 'Freshly baked rolls and bread loaves',
  },
]
