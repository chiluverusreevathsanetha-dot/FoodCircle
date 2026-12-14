import {
  CheckCircle2,
  HeartHandshake,
  Leaf,
  PackagePlus,
  Store,
  Truck,
  Users,
  Utensils,
} from 'lucide-react'
import donorFoodImg from '../assets/donor-surplus-food.jpg'
import foodBakeryImg from '../assets/food-bakery.jpg'
import foodMealsImg from '../assets/food-meals.jpg'
import foodProduceImg from '../assets/food-produce.jpg'
import heroFoodImg from '../assets/hero-food-rescue.jpg'
import howStepDonateImg from '../assets/how-step-donate.jpg'
import storyBridgeImg from '../assets/story-community-bridge.jpg'

/**
 * Clearly labelled demo statistics until connected to live backend data.
 */
export const COMMUNITY_IMPACT_STATS = [
  {
    id: 'meals-rescued',
    value: '12.5K+',
    label: 'Meals Rescued',
    icon: Utensils,
  },
  {
    id: 'communities-supported',
    value: '8.2K+',
    label: 'Communities Supported',
    icon: Users,
  },
  {
    id: 'active-donors',
    value: '1.2K+',
    label: 'Active Donors',
    icon: Leaf,
  },
]

/**
 * Clearly labelled demo food donation listings for discovery preview.
 */
export const AVAILABLE_FOOD_DONATIONS = [
  {
    id: 'surplus-veg-meal-packs',
    name: 'Surplus Vegetarian Meal Packs',
    category: 'Vegetarian Meals',
    label: 'FREE FOOD DONATION',
    quantity: '25 meal packs',
    location: 'Indiranagar · ~1.2 km away',
    pickupTime: 'Today, 6:30 PM – 8:30 PM',
    donor: 'GreenLeaf Kitchen (Demo Donor)',
    status: 'Available Now',
    image: foodMealsImg,
    alt: 'Fresh vegetarian rice bowls with roasted vegetables packed in eco-friendly meal boxes',
  },
  {
    id: 'leftover-bread-pastries',
    name: 'Leftover Bread & Pastries',
    category: 'Bakery & Bread',
    label: 'FREE FOOD DONATION',
    quantity: '18 loaves & pastries',
    location: 'Koramangala · ~2.1 km away',
    pickupTime: 'Today, 7:00 PM – 9:00 PM',
    donor: 'Morning Hearth Bakery (Demo Donor)',
    status: 'Pickup Open',
    image: foodBakeryImg,
    alt: 'Fresh croissants, sourdough loaves, and seeded rolls in a woven bakery basket',
  },
  {
    id: 'fresh-fruits-vegetables',
    name: 'Fresh Fruits & Vegetables',
    category: 'Fresh Produce',
    label: 'FREE FOOD DONATION',
    quantity: '14 kg fresh crates',
    location: 'Jayanagar · ~1.6 km away',
    pickupTime: 'Today, 5:30 PM – 7:30 PM',
    donor: 'Harvest Corner Market (Demo Donor)',
    status: 'Available Now',
    image: foodProduceImg,
    alt: 'Ripe mangoes, apples, oranges, and fresh leafy greens in market crates',
  },
  {
    id: 'excess-prepared-meals',
    name: 'Excess Prepared Meals',
    category: 'Prepared Meals',
    label: 'FREE FOOD DONATION',
    quantity: '30 sealed portions',
    location: 'HSR Layout · ~2.8 km away',
    pickupTime: 'Today, 8:00 PM – 9:30 PM',
    donor: 'Courtyard Dining Hall (Demo Donor)',
    status: 'Limited Window',
    image: donorFoodImg,
    alt: 'Sealed salad trays, grain bowls, and baked goods packed for community pickup',
  },
]

export const COMMUNITY_STORY_ROLES = [
  {
    title: 'Local Food Donors',
    description:
      'Neighborhood bakeries, cafés, kitchens, and event hosts share extra wholesome meals before closing time.',
    icon: Store,
  },
  {
    title: 'Caring Volunteers',
    description:
      'Volunteers help bridge the last mile—picking up fresh batches safely and coordinating warm handovers.',
    icon: Truck,
  },
  {
    title: 'Receiving Organizations',
    description:
      'Shelters, community kitchens, and care homes receive reliable nourishment for the people they serve.',
    icon: HeartHandshake,
  },
]

/**
 * Clearly labelled demo impact cards for the Community Impact section.
 */
export const COMMUNITY_IMPACT_CARDS = [
  {
    id: 'impact-meals',
    value: '12,500+',
    label: 'Meals Rescued',
    note: 'Demo metric',
    icon: Utensils,
  },
  {
    id: 'impact-donors',
    value: '1,200+',
    label: 'Food Donors',
    note: 'Demo metric',
    icon: Store,
  },
  {
    id: 'impact-receivers',
    value: '850+',
    label: 'Community Receivers',
    note: 'Demo metric',
    icon: Users,
  },
  {
    id: 'impact-handovers',
    value: '4,800+',
    label: 'Successful Handovers',
    note: 'Demo metric',
    icon: CheckCircle2,
  },
]

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    label: 'Step 1',
    title: 'Donate Food',
    description:
      'Donors share details of their surplus food and available pickup times.',
    image: howStepDonateImg,
    alt: 'Portioned vegetarian grain bowls and fresh seasonal fruit arranged beside kraft containers for listing',
    icon: PackagePlus,
  },
  {
    step: '02',
    label: 'Step 2',
    title: 'Connect',
    description:
      'Nearby eligible receivers discover donations and submit requests.',
    image: heroFoodImg,
    alt: 'Community volunteers organizing rescued food boxes for nearby distribution',
    icon: Users,
  },
  {
    step: '03',
    label: 'Step 3',
    title: 'Complete the Handover',
    description:
      'Donors and receivers coordinate pickup and complete the food handover.',
    image: storyBridgeImg,
    alt: 'Donor handing an insulated food crate to smiling community receivers during pickup',
    icon: CheckCircle2,
  },
]
