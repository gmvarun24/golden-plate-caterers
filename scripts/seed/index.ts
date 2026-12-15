/**
 * Seeds the site: occasions, add-ons, homepage copy and the real Suvarna Plate menus
 * (src/content/real-menus.ts), and removes the old sample menus. Safe to re-run: occasions and
 * add-ons are updated in place; menus and dishes are only added when missing.
 *
 *   npm run seed
 *
 * It never creates users (create the first owner in /admin) and never touches Brand Settings
 * or enquiries.
 */
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import sharp from 'sharp'

import type { Media } from '../../src/payload-types'

import { importRealMenus } from '../../src/content/import-menus'
import { MENU_DISHES, MENU_PACKAGES } from '../../src/content/real-menus'
import { removeSampleContent } from '../../src/content/remove-sample-content'

import { addOns, cuisines, eventTypes, siteSettings } from './data'
import { placeholderArt, type ArtPalette } from './placeholder-art'
import { PHOTO_SOURCES, photoForAddOn, photoForEvent, type PhotoKey } from './photo-sources'

type Slugged = { id: number }

/** Create or update a document matched on a unique field. */
async function upsert<T extends Slugged>(
  payload: Payload,
  collection: 'cuisines' | 'event-types' | 'vendors' | 'menu-items' | 'add-ons' | 'packages',
  where: Record<string, string>,
  data: Record<string, unknown>,
): Promise<T> {
  const [field, value] = Object.entries(where)[0]!
  const existing = await payload.find({
    collection,
    where: { [field]: { equals: value } },
    limit: 1,
    depth: 0,
  })
  const doc = existing.docs[0]
  const result = doc
    ? await payload.update({ collection, id: doc.id, data, depth: 0 })
    : await payload.create({ collection, data: data as never, depth: 0 })
  return result as unknown as T
}

/** One media file per alt; reused on re-runs. */
async function mediaFromBuffer(payload: Payload, key: string, alt: string, data: Buffer): Promise<number> {
  const existing = await payload.find({
    collection: 'media',
    where: { alt: { equals: alt } },
    limit: 1,
    depth: 0,
  })
  if (existing.docs[0]) return existing.docs[0].id
  const doc: Media = await payload.create({
    collection: 'media',
    data: { alt },
    file: { data, mimetype: 'image/webp', name: `${key}.webp`, size: data.length },
  })
  return doc.id
}

async function art(payload: Payload, key: string, alt: string, palette: ArtPalette): Promise<number> {
  return mediaFromBuffer(payload, key, alt, await placeholderArt(key, palette))
}

async function photo(payload: Payload, key: string, sourceKey: PhotoKey): Promise<number> {
  const source = PHOTO_SOURCES[sourceKey]
  // Reuse an already-imported copy of this photo (many dishes share one image).
  const existing = await payload.find({
    collection: 'media',
    where: { alt: { equals: source.alt } },
    limit: 1,
    depth: 0,
  })
  if (existing.docs[0]) return existing.docs[0].id
  try {
    const res = await fetch(source.url, { headers: { 'User-Agent': 'Suvarna Plate seed image importer' } })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const input = Buffer.from(await res.arrayBuffer())
    const data = await sharp(input)
      .rotate()
      .resize(1600, 1100, { fit: 'cover' })
      .webp({ quality: 84 })
      .toBuffer()
    return mediaFromBuffer(payload, key, source.alt, data)
  } catch (err) {
    payload.logger.warn(
      `[seed] Could not fetch real photo "${sourceKey}", using generated fallback: ${String(err)}`,
    )
    return art(payload, key, `${source.alt} fallback illustration`, source.palette)
  }
}

/** Alt texts the seed itself has created in earlier versions (never user uploads). */
const OLD_SEED_ALTS = new Set([
  'Traditional South Indian banana leaf meal',
  'Indian buffet table with many dishes',
  'Indian biryani served with sides',
  'Idli served on banana leaf with chutneys',
  'Close-up of Indian biryani',
  'Masala dosa served with chutneys and sambar',
])
const isSeedAlt = (alt: string) =>
  OLD_SEED_ALTS.has(alt) ||
  /^Overhead view of a festive thali for /.test(alt) ||
  /: (overhead view of the spread|plated detail)$/.test(alt) ||
  / fallback illustration$/.test(alt)

/** Deletes seed-created images that nothing references any more. User uploads are never touched. */
async function removeOrphanedSeedMedia(payload: Payload) {
  const used = new Set<number>()
  const add = (v: unknown) => {
    if (typeof v === 'number') used.add(v)
    else if (v && typeof v === 'object' && 'id' in v && typeof (v as { id: unknown }).id === 'number')
      used.add((v as { id: number }).id)
  }
  const all = async <T>(collection: 'event-types' | 'packages' | 'menu-items' | 'add-ons') =>
    (await payload.find({ collection, limit: 1000, depth: 0, overrideAccess: true })).docs as T[]
  for (const e of await all<{ heroImage?: unknown; seo?: { image?: unknown } }>('event-types'))
    [e.heroImage, e.seo?.image].forEach(add)
  for (const p of await all<{ gallery?: unknown[]; seo?: { image?: unknown } }>('packages'))
    [...(p.gallery ?? []), p.seo?.image].forEach(add)
  for (const m of await all<{ image?: unknown }>('menu-items')) add(m.image)
  for (const a of await all<{ image?: unknown }>('add-ons')) add(a.image)
  const brand = await payload.findGlobal({ slug: 'brand-settings', depth: 0 })
  ;[brand.logoLight, brand.logoDark, brand.logoMono, brand.favicon].forEach(add)
  const site = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
  ;[site.seo?.image, site.hero?.image].forEach(add)
  const media = await payload.find({ collection: 'media', limit: 5000, depth: 0, overrideAccess: true })
  for (const m of media.docs) {
    if (!used.has(m.id) && isSeedAlt(m.alt))
      await payload.delete({ collection: 'media', id: m.id, overrideAccess: true })
  }
}

/** Seeds (or refreshes) the catalogue. Exported for the integration tests. */
export async function runSeed(payload: Payload) {
  const log = (msg: string) => payload.logger.info(`[seed] ${msg}`)

  for (const [i, c] of cuisines.entries()) {
    await upsert(payload, 'cuisines', { slug: c.slug }, { ...c, displayOrder: (i + 1) * 10 })
  }
  log(`${cuisines.length} cuisines`)

  for (const [i, e] of eventTypes.entries()) {
    const heroImage = await photo(payload, `occasion-${e.slug}`, photoForEvent(e.slug))
    await upsert(payload, 'event-types', { slug: e.slug }, { ...e, heroImage, displayOrder: (i + 1) * 10 })
  }
  log(`${eventTypes.length} event types`)

  for (const a of addOns) {
    const image = await photo(
      payload,
      `addon-${a.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      photoForAddOn(a.name),
    )
    await upsert(
      payload,
      'add-ons',
      { name: a.name },
      { ...a, image, isGlobal: Boolean(a.isGlobal), active: true },
    )
  }
  log(`${addOns.length} add-ons`)

  // Photos the real menus refer to (by alt text), so dishes and menus get pictures.
  const wanted = new Set([
    ...MENU_DISHES.flatMap((d) => (d.photo ? [d.photo] : [])),
    ...MENU_PACKAGES.flatMap((p) => p.gallery),
  ])
  for (const [key, source] of Object.entries(PHOTO_SOURCES) as [
    PhotoKey,
    (typeof PHOTO_SOURCES)[PhotoKey],
  ][]) {
    if (wanted.has(source.alt)) await photo(payload, `menu-${key}`, key)
  }
  await importRealMenus(payload)
  await removeSampleContent(payload)

  // Before the orphan cleanup, so the hero photo counts as used.
  const heroImage = await photo(payload, 'home-hero', 'brassThali')
  await payload.updateGlobal({
    slug: 'site-settings',
    data: { ...siteSettings, hero: { ...siteSettings.hero, image: heroImage } },
  })
  log('site settings (homepage copy, hero image, FAQ, testimonials)')

  await removeOrphanedSeedMedia(payload)
  log('cleaned up unused seed images')

  log('done ✓')
}

// Run directly: `npm run seed`
if (process.argv[1]?.endsWith('seed/index.ts')) {
  getPayload({ config })
    .then(runSeed)
    .then(() => process.exit(0))
    .catch((err: unknown) => {
      console.error(err)
      process.exit(1)
    })
}
