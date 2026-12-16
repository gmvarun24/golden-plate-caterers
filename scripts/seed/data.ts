/**
 * Seed content: occasions, add-ons and homepage copy. The menus themselves are the real Suvarna
 * Plate menus in src/content/real-menus.ts. Prices are whole rupees.
 */
import type { AddOnCategory, AddOnPricingType } from '../../src/lib/catalog/constants'
import { MENU_CUISINES } from '../../src/content/real-menus'
import { FAQ_FIXES } from '../../src/content/remove-sample-content'
import { DEFAULT_HOW_IT_WORKS } from '../../src/globals/site-defaults'

export const cuisines = MENU_CUISINES
export type CuisineSlug = (typeof cuisines)[number]['slug']

export const eventTypes = [
  {
    slug: 'house-warming',
    name: 'House Warming (Gruhapravesha)',
    tagline: 'Bless the new home with a sattvik feast',
    description:
      'Early-morning pooja breakfasts and traditional banana-leaf lunches for your Gruhapravesha — pure veg, on time, and served with care.',
  },
  {
    slug: 'wedding',
    name: 'Wedding',
    tagline: 'Muhurtham meals worthy of the day',
    description:
      'Grand wedding feasts for 200 to 1,500 guests: South Indian sadyas, North Indian spreads and everything in between, with seamless service.',
  },
  {
    slug: 'wedding-reception',
    name: 'Wedding Reception',
    tagline: 'An evening your guests will talk about',
    description:
      'Reception dinners with live counters, chaats and elegant buffets — wedding reception catering done right.',
  },
  {
    slug: 'engagement',
    name: 'Engagement',
    tagline: 'The first celebration of many',
    description: 'Intimate to grand engagement menus, from nischitartham lunches to evening ring ceremonies.',
  },
  {
    slug: 'naming-ceremony',
    name: 'Naming Ceremony (Namakarana)',
    tagline: 'Welcome the little one with a gentle feast',
    description: 'Light, sattvik menus for Namakarana and cradle ceremonies at home or in a hall.',
  },
  {
    slug: 'birthday',
    name: 'Birthday',
    tagline: 'From first birthdays to sixtieth',
    description: 'Kid-friendly buffets, chaat counters and dessert tables for birthdays of every age.',
  },
  {
    slug: 'anniversary',
    name: 'Anniversary',
    tagline: 'Celebrate the years, beautifully',
    description:
      'Elegant anniversary dinners — from a quiet family meal to a 50th with the whole extended family.',
  },
  {
    slug: 'party',
    name: 'Party & Get-together',
    tagline: 'Good food, zero fuss',
    description: 'House parties, alumni meets and festive get-togethers with crowd-pleasing menus.',
  },
  {
    slug: 'corporate',
    name: 'Corporate Events',
    tagline: 'Working lunches to annual days',
    description: 'Reliable corporate catering for offsites, launches, town halls and annual days.',
  },
] as const
export type EventSlug = (typeof eventTypes)[number]['slug']

type AddOnSeed = {
  name: string
  description: string
  pricingType: AddOnPricingType
  price: number
  category: AddOnCategory
  isGlobal?: boolean
}

export const addOns: AddOnSeed[] = [
  {
    name: 'Live dosa counter',
    description: 'Chef-run counter: masala, ghee roast, set and benne dosa.',
    pricingType: 'per_plate',
    price: 60,
    category: 'live-counter',
  },
  {
    name: 'Chaat counter',
    description: 'Pani puri, sev puri and dahi papdi, made to order.',
    pricingType: 'per_plate',
    price: 55,
    category: 'live-counter',
  },
  {
    name: 'Live ice-cream counter',
    description: 'Cold-stone style with toppings.',
    pricingType: 'per_plate',
    price: 50,
    category: 'desserts',
  },
  {
    name: 'Mocktail bar',
    description: 'Three signature mocktails, served by a bartender.',
    pricingType: 'per_plate',
    price: 70,
    category: 'beverages',
  },
  {
    name: 'Filter coffee station',
    description: 'Kumbakonam degree coffee, served in davara-tumbler.',
    pricingType: 'per_plate',
    price: 35,
    category: 'beverages',
  },
  {
    name: 'Paan counter',
    description: 'Sweet and saada paan, made fresh.',
    pricingType: 'per_plate',
    price: 30,
    category: 'other',
  },
  {
    name: 'Banana-leaf service',
    description: 'Seated service on banana leaf, course by course.',
    pricingType: 'per_plate',
    price: 25,
    category: 'banana-leaf',
    isGlobal: true,
  },
  {
    name: 'Service staff (team of 6)',
    description: 'Uniformed servers for up to 5 hours.',
    pricingType: 'flat',
    price: 9000,
    category: 'service-staff',
    isGlobal: true,
  },
  {
    name: 'Buffet floral décor',
    description: 'Fresh marigold and jasmine styling for the buffet line.',
    pricingType: 'flat',
    price: 18000,
    category: 'decor',
    isGlobal: true,
  },
  {
    name: 'Transport & setup',
    description: 'Delivery and setup at your venue.',
    pricingType: 'flat',
    price: 3000,
    category: 'transport',
    isGlobal: true,
  },
]

/** Menus, dishes and their cuisines come from the real menus: src/content/real-menus.ts. */

export const siteSettings = {
  hero: {
    eyebrow: 'Event catering',
    headline: 'Every occasion, served *in gold*.',
    subheadline:
      'From Gruhapravesha breakfasts to wedding receptions for a thousand — curated menus you can shape plate by plate, with a live price as you go.',
  },
  finalCta: {
    headline: 'Let’s plan your menu *together*.',
    body: 'Call, WhatsApp or send an enquiry — we reply within one business day.',
  },
  howItWorks: DEFAULT_HOW_IT_WORKS,
  whyChooseUs: [
    {
      title: 'One brand, one promise',
      body: 'Every event is planned, tasted and quality-checked by our team. You deal with one name from first call to last plate.',
    },
    {
      title: 'Menus you can shape',
      body: 'Pick dishes section by section, swap in premium favourites and see your estimate update as you go.',
    },
    {
      title: 'Clear, honest pricing',
      body: 'Starting prices per plate by guest count, every add-on itemised. No online payment — we confirm everything with you on a chat or call.',
    },
    { title: 'End to end', body: 'Homes to convention halls — setup, service and clean-up handled.' },
  ],
  faq: [
    {
      question: 'How is the price calculated?',
      answer:
        'Each menu has a per-plate price that drops as your guest count grows. Premium dishes and per-plate add-ons are added per guest; flat add-ons such as service staff are added once. Every price you see is a starting price — we confirm the final price on a chat or call.',
    },
    {
      question: 'Do I pay online?',
      answer:
        'No. There is no online payment. Send an enquiry, we chat or call to finalise the menu and details, and payment is agreed directly with our team.',
    },
    {
      question: 'What is the minimum number of guests?',
      answer:
        FAQ_FIXES[
          'Most menus start at 30–50 guests; wedding menus start at 150–200. Each package shows its guest range.'
        ]!,
    },
    {
      question: 'Can you do Jain or no-onion-no-garlic food?',
      answer:
        FAQ_FIXES[
          'Yes. Our Jain menu is prepared without onion, garlic or root vegetables, and our Gruhapravesha menu is fully sattvik.'
        ]!,
    },
    {
      question: 'How far in advance should I book?',
      answer:
        'For weddings, 4–8 weeks ahead is ideal. For house-warmings and parties, a week is usually enough — but call us even if it is sooner.',
    },
  ],
  // Real reviews are added in the admin; until then the homepage shows an “Unveiling soon” panel.
  testimonials: [] as { quote: string; name: string; occasion?: string; area?: string }[],
}
