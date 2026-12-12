import {
  Apple,
  Building2,
  Camera,
  Carrot,
  CheckCircle2,
  Croissant,
  Handshake,
  PackageCheck,
  ShoppingBasket,
  Utensils,
} from 'lucide-react'
import donorFoodImg from '../assets/donor-surplus-food.jpg'
import foodBakeryImg from '../assets/food-bakery.jpg'
import foodMealsImg from '../assets/food-meals.jpg'
import foodProduceImg from '../assets/food-produce.jpg'

/**
 * Clearly labelled demo food donation listings for homepage marketplace preview.
 */
export const FEATURED_DEMO_DONATIONS = [
  {
    id: 'demo-veg-bowls',
    name: 'Warm Veg Rice Bowls',
    category: 'Meals',
    quantity: '25 meal packs',
    location: 'Indiranagar · ~1.2 km',
    pickupTime: 'Today, 6:30 PM – 8:30 PM',
    image: foodMealsImg,
    alt: 'Packed vegetarian rice bowls with roasted vegetables and flatbread',
  },
  {
    id: 'demo-bakery-basket',
    name: 'Artisan Bakery Assortment',
    category: 'Bakery',
    quantity: '18 loaves & pastries',
    location: 'Koramangala · ~2.1 km',
    pickupTime: 'Today, 7:00 PM – 9:00 PM',
    image: foodBakeryImg,
    alt: 'Fresh croissants, sourdough loaves, and seeded rolls in a bakery basket',
  },
  {
    id: 'demo-fresh-produce',
    name: 'Seasonal Fruits & Greens',
    category: 'Fruits',
    quantity: '14 kg fresh crates',
    location: 'Jayanagar · ~1.6 km',
    pickupTime: 'Today, 5:30 PM – 7:30 PM',
    image: foodProduceImg,
    alt: 'Ripe mangoes, apples, oranges, and fresh leafy greens in woven crates',
  },
  {
    id: 'demo-catering-trays',
    name: 'Fresh Café Salad & Grain Trays',
    category: 'Meals',
    quantity: '30 sealed portions',
    location: 'HSR Layout · ~2.8 km',
    pickupTime: 'Today, 8:00 PM – 9:30 PM',
    image: donorFoodImg,
    alt: 'Sealed salad bowls, grain trays, and pastries prepared for pickup',
  },
]

export const FOOD_CATEGORIES = [
  {
    id: 'meals',
    name: 'Meals',
    tagline: 'Freshly prepared dishes',
    icon: Utensils,
  },
  {
    id: 'bakery',
    name: 'Bakery',
    tagline: 'Bread, buns & pastries',
    icon: Croissant,
  },
  {
    id: 'fruits',
    name: 'Fruits',
    tagline: 'Seasonal fresh harvest',
    icon: Apple,
  },
  {
    id: 'vegetables',
    name: 'Vegetables',
    tagline: 'Farm-fresh greens',
    icon: Carrot,
  },
  {
    id: 'groceries',
    name: 'Groceries',
    tagline: 'Staples & sealed packs',
    icon: ShoppingBasket,
  },
]

export const HOW_IT_WORKS_CARDS = [
  {
    step: '01',
    title: 'List Food',
    description:
      'Snap a quick photo, add portion count, and pick a convenient pickup window in under a minute.',
    icon: Camera,
  },
  {
    step: '02',
    title: 'Connect With People',
    description:
      'Nearby organizations and community kitchens discover your listing and reserve what they need.',
    icon: Handshake,
  },
  {
    step: '03',
    title: 'Complete the Handover',
    description:
      'Coordinate pickup smoothly and mark the donation complete once food is safely handed over.',
    icon: CheckCircle2,
  },
]

/**
 * Clearly labelled demo statistics until connected to live backend data.
 */
export const IMPACT_DEMO_STATS = [
  {
    id: 'meals-rescued',
    value: '18,450+',
    label: 'Meals rescued',
    icon: Utensils,
  },
  {
    id: 'donations-completed',
    value: '1,240+',
    label: 'Donations completed',
    icon: PackageCheck,
  },
  {
    id: 'active-donors',
    value: '320+',
    label: 'Active donors',
    icon: Building2,
  },
]
