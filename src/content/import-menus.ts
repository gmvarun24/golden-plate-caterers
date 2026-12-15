import type { Payload, PayloadRequest } from 'payload'

import { MENU_CUISINES, MENU_DISHES, MENU_EVENT_TYPES, MENU_PACKAGES, type MenuSection } from './real-menus'

/**
 * Adds the real menus to the CMS. Create-only and safe to re-run:
 * - cuisines, occasions and dishes are matched by slug / name and reused when they exist;
 * - a package whose slug already exists is skipped, so edits made in the admin are never undone;
 * - new packages are published straight away (prices are "from" estimates the team can edit).
 */
export async function importRealMenus(payload: Payload, req?: Partial<PayloadRequest>) {
  const opts = { req, overrideAccess: true, depth: 0 } as const
  const log = (msg: string) => payload.logger.info(`[menus] ${msg}`)

  const findId = async (
    collection: 'cuisines' | 'event-types' | 'menu-items' | 'packages' | 'media',
    field: string,
    value: string,
  ): Promise<number | undefined> => {
    const res = await payload.find({ collection, where: { [field]: { equals: value } }, limit: 1, ...opts })
    return res.docs[0]?.id as number | undefined
  }

  const cuisineIds = new Map<string, number>()
  let created = 0
  for (const c of MENU_CUISINES) {
    let id = await findId('cuisines', 'slug', c.slug)
    if (!id) {
      const count = (await payload.count({ collection: 'cuisines', ...opts })).totalDocs
      id = (
        await payload.create({
          collection: 'cuisines',
          data: { ...c, displayOrder: (count + 1) * 10 },
          ...opts,
        })
      ).id
      created++
    }
    cuisineIds.set(c.slug, id)
  }
  log(`cuisines: ${created} added`)

  const eventIds = new Map<string, number>()
  created = 0
  for (const e of MENU_EVENT_TYPES) {
    let id = await findId('event-types', 'slug', e.slug)
    if (!id) {
      id = (await payload.create({ collection: 'event-types', data: { ...e }, ...opts })).id
      created++
    }
    eventIds.set(e.slug, id)
  }
  log(`occasions: ${created} added`)

  const photoIds = new Map<string, number | undefined>()
  const photo = async (alt?: string) => {
    if (!alt) return undefined
    if (!photoIds.has(alt)) photoIds.set(alt, await findId('media', 'alt', alt))
    return photoIds.get(alt)
  }

  const dishIds = new Map<string, number>()
  created = 0
  let refreshed = 0
  for (const dish of MENU_DISHES) {
    let id = await findId('menu-items', 'name', dish.name)
    if (id && SAMPLE_TEXT[dish.name]) {
      // A dish the old sample catalogue also had: take the real menu's wording, unless edited since.
      const existing = await payload.findByID({ collection: 'menu-items', id, ...opts })
      if (existing.description === SAMPLE_TEXT[dish.name]) {
        await payload.update({
          collection: 'menu-items',
          id,
          data: {
            description: dish.description,
            cuisine: cuisineIds.get(dish.cuisine),
            spiceLevel: String(dish.spice ?? 1) as '0' | '1' | '2' | '3',
          },
          ...opts,
        })
        refreshed++
      }
    }
    if (!id) {
      id = (
        await payload.create({
          collection: 'menu-items',
          data: {
            name: dish.name,
            description: dish.description,
            diet: 'veg',
            spiceLevel: String(dish.spice ?? 1) as '0' | '1' | '2' | '3',
            cuisine: cuisineIds.get(dish.cuisine),
            image: await photo(dish.photo),
            isPremium: false,
            surchargePerPlate: 0,
            defaultSelected: false,
          },
          ...opts,
        })
      ).id
      created++
    }
    dishIds.set(dish.name, id)
  }
  log(`dishes: ${created} added, ${refreshed} sample dishes updated to the real menu`)

  const dish = (name: string) => {
    const id = dishIds.get(name)
    if (!id) throw new Error(`Menu data error: unknown dish "${name}"`)
    return id
  }
  const section = (s: MenuSection) => {
    const options = (s.options ?? []).filter((n) => !s.picks.includes(n))
    return {
      title: s.title,
      description: s.description,
      rule: { min: s.min ?? s.picks.length, max: s.max ?? s.picks.length },
      items: [
        ...s.picks.map((n) => ({
          menuItem: dish(n),
          premium: 'inherit' as const,
          defaultSelected: 'yes' as const,
        })),
        ...options.map((n) => ({
          menuItem: dish(n),
          premium: 'inherit' as const,
          defaultSelected: 'no' as const,
        })),
      ],
    }
  }

  created = 0
  for (const p of MENU_PACKAGES) {
    if (await findId('packages', 'slug', p.slug)) continue
    const gallery = (await Promise.all(p.gallery.map((alt) => photo(alt)))).filter((id): id is number =>
      Boolean(id),
    )
    await payload.create({
      collection: 'packages',
      data: {
        title: p.title,
        slug: p.slug,
        diet: 'veg',
        eventTypes: p.eventTypes.map((s) => eventIds.get(s)!),
        cuisines: p.cuisines.map((s) => cuisineIds.get(s)!),
        shortDescription: p.shortDescription,
        description: richText(p.description),
        gallery,
        minGuests: p.minGuests,
        maxGuests: p.maxGuests,
        priceTiers: p.tiers.map(([minGuests, maxGuests, pricePerPlate]) => ({
          minGuests,
          maxGuests,
          pricePerPlate,
        })),
        sections: p.sections.map(section),
        published: true,
        featured: Boolean(p.featured),
        popularity: p.popularity,
      },
      ...opts,
    })
    created++
  }
  log(`menus: ${created} added and published`)
}

/** Descriptions the old sample seed gave dishes that the real menus also have. */
const SAMPLE_TEXT: Record<string, string> = {
  'Paneer Tikka': 'Tandoor-charred cottage cheese with peppers.',
  'Bisi Bele Bath': 'Rice, lentils and vegetables with a spiced tamarind masala.',
  'Lemon Rice': 'Tangy rice with peanuts and curry leaves.',
  Puliyogare: 'Temple-style tamarind rice.',
  'Coconut Rice': 'Fresh coconut, cashews and mild tempering.',
  'Jeera Rice': 'Basmati with cumin and ghee.',
  'Ghee Rice': 'Kaima rice cooked in ghee with fried onions.',
  'Badam Halwa': 'Almond halwa slow-cooked in ghee.',
  Rasmalai: 'Chenna discs in saffron milk.',
}

const richText = (paras: string[]) => ({
  root: {
    type: 'root',
    version: 1,
    direction: 'ltr' as const,
    format: '' as const,
    indent: 0,
    children: paras.map((text) => ({
      type: 'paragraph',
      version: 1,
      direction: 'ltr' as const,
      format: '' as const,
      indent: 0,
      textFormat: 0,
      textStyle: '',
      children: [
        { type: 'text', version: 1, text, format: 0, style: '', mode: 'normal' as const, detail: 0 },
      ],
    })),
  },
})
