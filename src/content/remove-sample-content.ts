import type { Payload, PayloadRequest } from 'payload'

/**
 * Removes the placeholder catalogue that the first version of the seed created, now that the
 * real menus replace it. Frozen lists, matched exactly, so anything the team created themselves
 * is never touched:
 * - the six sample packages (enquiries keep their own snapshot of what was quoted);
 * - sample dishes, fictional partner kitchens and unused sample cuisines, only when no remaining
 *   package uses them;
 * - the four made-up reviews, and two FAQ answers that described the sample menus.
 */
const SAMPLE_PACKAGES = [
  'gruhapravesha-sattvik-sadya',
  'classic-celebration-buffet',
  'chettinad-feast',
  'royal-wedding-banquet',
  'coastal-reception-grand',
  'jain-shubh-bhoj',
]

const SAMPLE_DISHES = [
  'Panakam',
  'Neer Mor',
  'Badam Milk',
  'Fresh Lime Soda',
  'Rose Sherbet',
  'Tender Coconut Water',
  'Maddur Vada',
  'Mysore Bonda',
  'Gobi 65',
  'Dahi Kebab',
  'Hara Bhara Kebab',
  'Corn Cheese Balls',
  'Mushroom Pepper Fry',
  'Chicken 65',
  'Chettinad Pepper Chicken',
  'Mutton Sukka',
  'Fish Amritsari',
  'Prawn Koliwada',
  'Andhra Chilli Chicken',
  'Kerala Fish Fry',
  'Vegetable Sagu',
  'Majjige Huli',
  'Kootu',
  'Avial',
  'Paneer Butter Masala',
  'Dal Makhani',
  'Kadai Vegetable',
  'Malai Kofta',
  'Dum Aloo Kashmiri',
  'Mixed Veg Chettinad',
  'Gutti Vankaya',
  'Chicken Chettinad',
  'Butter Chicken',
  'Mutton Rogan Josh',
  'Kerala Fish Curry',
  'Andhra Mutton Curry',
  'Malabar Prawn Curry',
  'Egg Roast',
  'Steamed Rice',
  'Vegetable Pulao',
  'Vegetable Dum Biryani',
  'Chicken Dum Biryani',
  'Mutton Biryani',
  'Chapati',
  'Butter Naan',
  'Poori',
  'Malabar Parotta',
  'Appam',
  'Neer Dosa',
  'Obbattu (Holige)',
  'Semiya Payasam',
  'Kesari Bath',
  'Mysore Pak',
  'Elaneer Payasam',
  'Gulab Jamun',
  'Ada Pradhaman',
  'Vanilla Ice Cream',
  'Khaman Dhokla',
  'Jain Hara Bhara Kebab',
  'Jain Paneer Tikka',
  'Jain Paneer Butter Masala',
  'Gatte ki Sabzi',
  'Jain Dal Tadka',
  'Jain Kadhi',
  'Jain Vegetable Pulao',
  'Methi Thepla',
  'Shrikhand',
  'Moong Dal Halwa',
  'Phirni',
]

const SAMPLE_VENDOR_CODES = ['V01', 'V02']
const SAMPLE_CUISINES = ['chettinad', 'kerala', 'andhra']

const SAMPLE_REVIEWERS = ['Lakshmi R.', 'Arjun & Meera', 'Priya S.', 'Kiran M.']

/** Old answer → new answer, replaced only when the answer is still exactly the sample text. */
export const FAQ_FIXES: Record<string, string> = {
  'Most menus start at 30–50 guests; wedding menus start at 150–200. Each package shows its guest range.':
    'Our menus start at 50–100 guests, and each menu shows its guest range. For smaller gatherings, call us — we’re happy to help.',
  'Yes. Our Jain menu is prepared without onion, garlic or root vegetables, and our Gruhapravesha menu is fully sattvik.':
    'Yes. Tell us when you enquire and we’ll prepare your menu without onion, garlic or root vegetables.',
}

export async function removeSampleContent(payload: Payload, req?: Partial<PayloadRequest>) {
  const opts = { req, overrideAccess: true, depth: 0 } as const
  const log = (msg: string) => payload.logger.info(`[cleanup] ${msg}`)

  const removed = await payload.delete({
    collection: 'packages',
    where: { slug: { in: SAMPLE_PACKAGES } },
    ...opts,
  })
  log(`sample menus removed: ${removed.docs.length}`)

  // What the remaining menus still use.
  const remaining = (await payload.find({ collection: 'packages', limit: 1000, pagination: false, ...opts }))
    .docs
  const used = { dishes: new Set<number>(), vendors: new Set<number>(), cuisines: new Set<number>() }
  const id = (v: unknown) => (typeof v === 'number' ? v : (v as { id?: number } | null)?.id)
  for (const p of remaining) {
    for (const s of p.sections ?? []) for (const i of s.items ?? []) used.dishes.add(id(i.menuItem)!)
    if (p.vendor) used.vendors.add(id(p.vendor)!)
    for (const c of p.cuisines ?? []) used.cuisines.add(id(c)!)
  }

  const dishes = (
    await payload.find({
      collection: 'menu-items',
      where: { name: { in: SAMPLE_DISHES } },
      limit: 1000,
      pagination: false,
      ...opts,
    })
  ).docs
  const unusedDishes = dishes.filter((d) => !used.dishes.has(d.id)).map((d) => d.id)
  if (unusedDishes.length)
    await payload.delete({ collection: 'menu-items', where: { id: { in: unusedDishes } }, ...opts })
  log(`sample dishes removed: ${unusedDishes.length}`)

  const vendors = (
    await payload.find({ collection: 'vendors', where: { code: { in: SAMPLE_VENDOR_CODES } }, ...opts })
  ).docs
  const unusedVendors = vendors.filter((v) => !used.vendors.has(v.id)).map((v) => v.id)
  if (unusedVendors.length)
    await payload.delete({ collection: 'vendors', where: { id: { in: unusedVendors } }, ...opts })
  log(`sample partner kitchens removed: ${unusedVendors.length}`)

  const remainingDishes = (
    await payload.find({ collection: 'menu-items', limit: 5000, pagination: false, ...opts })
  ).docs
  for (const d of remainingDishes) if (d.cuisine) used.cuisines.add(id(d.cuisine)!)
  const cuisines = (
    await payload.find({ collection: 'cuisines', where: { slug: { in: SAMPLE_CUISINES } }, ...opts })
  ).docs
  const unusedCuisines = cuisines.filter((c) => !used.cuisines.has(c.id)).map((c) => c.id)
  if (unusedCuisines.length)
    await payload.delete({ collection: 'cuisines', where: { id: { in: unusedCuisines } }, ...opts })
  log(`unused sample cuisines removed: ${unusedCuisines.length}`)

  const site = await payload.findGlobal({ slug: 'site-settings', ...opts })
  const testimonials = (site.testimonials ?? []).filter((t) => !SAMPLE_REVIEWERS.includes(t.name))
  const faq = (site.faq ?? []).map((f) => ({ ...f, answer: FAQ_FIXES[f.answer] ?? f.answer }))
  const changed =
    testimonials.length !== (site.testimonials ?? []).length ||
    faq.some((f, i) => f.answer !== site.faq?.[i]?.answer)
  if (changed) {
    await payload.updateGlobal({ slug: 'site-settings', data: { testimonials, faq }, ...opts })
    log('sample reviews and FAQ answers updated')
  }
}
