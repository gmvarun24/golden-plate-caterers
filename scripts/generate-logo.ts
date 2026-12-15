/**
 * Generates the placeholder brand logo from the brand fonts, with text outlined to paths so
 * the SVGs render identically everywhere (img tags, emails, OG images, admin).
 *
 *   npm run generate:logo
 *
 * Outputs
 *   public/brand/{logo,mark}-{light,dark,mono}.svg, logo-stacked-{light,dark}.svg, favicon.svg,
 *   wordmark.svg, tagline.svg
 *   src/components/brand/logo-geometry.ts   (same geometry for the inline React <Logo/>)
 *
 * To use a real logo instead, drop SVGs into public/brand/ (same filenames) or upload them in
 * /admin → Brand Settings. This script is only for the placeholder.
 */
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import opentype from 'opentype.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = (p: string) => path.join(root, p)

function loadFont(file: string): opentype.Font {
  const buf = readFileSync(out(`node_modules/@fontsource/${file}`))
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength))
}

// The app's own fonts: Fraunces (display, one step heavier so the name holds up small) and Inter Tight.
const display = loadFont('fraunces/files/fraunces-latin-500-normal.woff')
const body = loadFont('inter-tight/files/inter-tight-latin-500-normal.woff')

const r = (n: number) => Math.round(n * 100) / 100

/** Serialise path commands ourselves: opentype.js 1.x `toPathData()` can emit NaN when rounding. */
function pathData(p: opentype.Path): string {
  const n = (v: number | undefined) => {
    if (v === undefined || !Number.isFinite(v)) throw new Error('Non-finite coordinate in glyph path')
    return String(r(v))
  }
  return p.commands
    .map((c) => {
      switch (c.type) {
        case 'M':
        case 'L':
          return `${c.type}${n(c.x)} ${n(c.y)}`
        case 'Q':
          return `Q${n(c.x1)} ${n(c.y1)} ${n(c.x)} ${n(c.y)}`
        case 'C':
          return `C${n(c.x1)} ${n(c.y1)} ${n(c.x2)} ${n(c.y2)} ${n(c.x)} ${n(c.y)}`
        case 'Z':
          return 'Z'
      }
    })
    .join('')
}

/** Lay out text glyph by glyph (kerning + tracking) and return path data + advance width. */
function textPath(font: opentype.Font, text: string, size: number, x: number, y: number, tracking = 0) {
  const scale = size / font.unitsPerEm
  let cursor = x
  const parts: string[] = []
  // Plain cmap lookup: opentype.js 1.x cannot apply some of these fonts' GSUB lookups.
  const glyphs = Array.from(text).map((ch) => font.charToGlyph(ch))
  glyphs.forEach((glyph, i) => {
    parts.push(pathData(glyph.getPath(cursor, y, size)))
    const next = glyphs[i + 1]
    const kern = next ? font.getKerningValue(glyph, next) : 0
    cursor += ((glyph.advanceWidth ?? 0) + kern) * scale
    if (next) cursor += tracking
  })
  return { d: parts.join(''), width: cursor - x }
}

// ── Geometry ────────────────────────────────────────────────────────────────
// Mark (64×64): a lotus in bloom inside a round gold emblem — fine outer and inner rings with a
// zigzag border and a ring of dots between them, like a temple plate (suvarna = gold).
const MARK = 64
const C = MARK / 2
const R_OUT = 30.2
const R_IN = 21.6
const STROKE = { outer: 1.8, inner: 1.3, detail: 0.6, petal: 0.85, bold: 4.6 }

const ring = (ρ: number) => `M${r(C - ρ)} ${C}a${ρ} ${ρ} 0 1 0 ${r(2 * ρ)} 0a${ρ} ${ρ} 0 1 0 ${r(-2 * ρ)} 0Z`
const onRing = (ρ: number, a: number) => ({ x: C + ρ * Math.cos(a), y: C + ρ * Math.sin(a), nx: -Math.cos(a), ny: -Math.sin(a) })

const ARCH_OUTER = ring(R_OUT)
const ARCH_INNER = ring(R_IN)
// Zigzag border just inside the outer ring (an even number of points so it closes cleanly).
const ZIG = (() => {
  const ρ = 27.9, depth = 2.2, n = 2 * Math.round((2 * Math.PI * ρ) / 1.55 / 2)
  const pts = Array.from({ length: n }, (_, i) => {
    const p = onRing(ρ, (i / n) * 2 * Math.PI)
    const d = i % 2 ? depth : 0
    return `${r(p.x + p.nx * d)} ${r(p.y + p.ny * d)}`
  })
  return `M${pts.join('L')}Z`
})()
// A ring of dots between the zigzag and the inner ring.
const DOTS_PATH = (() => {
  const ρ = 23.95, n = Math.round((2 * Math.PI * ρ) / 2.1)
  return Array.from({ length: n }, (_, i) => onRing(ρ, (i / n) * 2 * Math.PI))
    .map((p) => `M${r(p.x - 0.55)} ${r(p.y)}a.55 .55 0 1 0 1.1 0a.55 .55 0 1 0 -1.1 0Z`)
    .join('')
})()
const CURLS = ''

// Lotus: back petals first, then the front ones; each a soft gold fill with a fine outline.
const mirror = (path: string) => path.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${r(2 * C - Number(x))} ${y}`)
const P = {
  outer: 'M30.5 52.5C23 52.3 16.5 46.4 15.6 38C22.4 39 28 44.4 30.5 52.5Z',
  inner: 'M31 52.4C25 49.4 21.6 38.6 23.4 28.6C28 32.8 31 41 31 52.4Z',
  centre: 'M32 52.6C26.4 46.4 26.6 30.2 32 21.6C37.4 30.2 37.6 46.4 32 52.6Z',
  low: 'M31 54C24 55.6 16.6 53.8 12.8 49.2C19.6 48.2 26.8 49.8 31 54Z',
  bud: 'M32 53.6C29.6 55.4 29.6 58.6 32 60.4C34.4 58.6 34.4 55.4 32 53.6Z',
}
const LOTUS_K = 0.88
/** Vertical extent of a path's coordinates (control points included: close enough to centre by). */
const yRange = (path: string) => {
  const ys = [...path.matchAll(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g)].map((m) => Number(m[2]))
  return [Math.min(...ys), Math.max(...ys)] as const
}
// Centre the whole flower (bud included) on the plate's centre.
const LOTUS_DY = (() => {
  const [y1, y2] = yRange(P.outer + P.inner + P.centre + P.low + P.bud)
  const sy = (y: number) => 54 + (y - 54) * LOTUS_K
  return r(C - (sy(y1) + sy(y2)) / 2)
})()
/** Scale a lotus path about its base point, then move it, so it sits low and wide in the arch. */
const place = (path: string, k = LOTUS_K, cx = C, cy = 54, dy = LOTUS_DY) =>
  path.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${r(cx + (Number(x) - cx) * k)} ${r(cy + (Number(y) - cy) * k + dy)}`)
const LOTUS_BACK = place(P.outer + mirror(P.outer))
const LOTUS_MID = place(P.inner + mirror(P.inner))
const LOTUS_FRONT = place(P.centre + P.low + mirror(P.low) + P.bud)
const VEINS = place(
  'M32 49.5C30.2 43 30.2 32 32 25.5C33.8 32 33.8 43 32 49.5Z' + // petal-within-petal
  'M30 49C27 45 25.4 38 25.6 32.6' + mirror('M30 49C27 45 25.4 38 25.6 32.6') +
  'M29 51.2C24.8 49.6 20.4 45.6 18.6 41.2' + mirror('M29 51.2C24.8 49.6 20.4 45.6 18.6 41.2') +
  'M29.4 53C24.6 53.4 19.6 52.4 16.4 50.2' + mirror('M29.4 53C24.6 53.4 19.6 52.4 16.4 50.2'))


type Box = { x1: number; y1: number; x2: number; y2: number }
function lay(font: opentype.Font, text: string, size: number, x: number, y: number, tracking = 0) {
  const t = textPath(font, text, size, x, y, tracking)
  const scale = size / font.unitsPerEm
  // Bounding box from the glyph outlines (for tight crops of the mask SVGs).
  let cursor = x
  const box: Box = { x1: Infinity, y1: Infinity, x2: -Infinity, y2: -Infinity }
  const glyphs = Array.from(text).map((ch) => font.charToGlyph(ch))
  glyphs.forEach((g, i) => {
    const gp = g.getPath(cursor, y, size)
    const bb = gp.getBoundingBox()
    if (gp.commands.length > 0 && Number.isFinite(bb.x1)) {
      box.x1 = Math.min(box.x1, bb.x1)
      box.y1 = Math.min(box.y1, bb.y1)
      box.x2 = Math.max(box.x2, bb.x2)
      box.y2 = Math.max(box.y2, bb.y2)
    }
    const next = glyphs[i + 1]
    cursor += ((g.advanceWidth ?? 0) + (next ? font.getKerningValue(g, next) : 0)) * scale + (next ? tracking : 0)
  })
  return { ...t, box }
}

// Horizontal lockup (header/footer): mark | "SUVARNA PLATE" over the tagline, whose words are
// separated by small four-point stars and stretched to the name's width.
const GAP = 14
const textX = MARK + GAP
const NAME = 'SUVARNA PLATE'
const TAG_WORDS = ['WEDDING', '&', 'EVENT', 'CATERING']
const star = (cx: number, cy: number, s: number) =>
  `M${r(cx)} ${r(cy - s)}Q${r(cx + s * .18)} ${r(cy - s * .18)} ${r(cx + s)} ${r(cy)}Q${r(cx + s * .18)} ${r(cy + s * .18)} ${r(cx)} ${r(cy + s)}` +
  `Q${r(cx - s * .18)} ${r(cy + s * .18)} ${r(cx - s)} ${r(cy)}Q${r(cx - s * .18)} ${r(cy - s * .18)} ${r(cx)} ${r(cy - s)}Z`
/** Lay the tagline words across [x0, x0 + width] with a star in each gap. */
function tagline(size: number, x0: number, width: number, baseline: number) {
  const plain = TAG_WORDS.map((w) => lay(body, w, size, 0, 0))
  const letters = TAG_WORDS.join('').length
  const P0 = plain.reduce((acc, w) => acc + (w.box.x2 - w.box.x1), 0)
  const T = (width - P0) / (letters - TAG_WORDS.length + 3 * 3.2) // gap = 3.2 × letter tracking
  const G = 3.2 * T
  let x = x0
  const parts: string[] = []
  const boxes: Box[] = []
  TAG_WORDS.forEach((w, i) => {
    const pw = plain[i]!
    const t = lay(body, w, size, x - pw.box.x1, baseline, T)
    parts.push(t.d)
    boxes.push(t.box)
    x = t.box.x2
    if (i < TAG_WORDS.length - 1) {
      const capH = t.box.y2 - t.box.y1
      parts.push(star(x + G / 2, t.box.y1 + capH / 2, Math.min(capH * .32, G * .3)))
      x += G
    }
  })
  const box = boxes.reduce((a, bx) => ({ x1: Math.min(a.x1, bx.x1), y1: Math.min(a.y1, bx.y1), x2: Math.max(a.x2, bx.x2), y2: Math.max(a.y2, bx.y2) }))
  return { d: parts.join(''), box }
}
const NAME_SIZE = 35
const TAG_SIZE = 9.4
const LINE_GAP = 19 // baseline to baseline
// Lay out once, then shift both lines so the text block is centred on the mark's centre line.
const firstWord = lay(display, NAME, NAME_SIZE, textX, 37, 0.4)
const firstTag = tagline(TAG_SIZE, firstWord.box.x1, firstWord.box.x2 - firstWord.box.x1, 37 + LINE_GAP)
const shiftY = C - (firstWord.box.y1 + firstTag.box.y2) / 2
const word = lay(display, NAME, NAME_SIZE, textX, r(37 + shiftY), 0.4)
const wordW = word.box.x2 - word.box.x1
const tag = tagline(TAG_SIZE, word.box.x1, wordW, r(37 + LINE_GAP + shiftY))
const LOGO_W = Math.ceil(Math.max(word.box.x2, tag.box.x2) + 2)
const LOGO_H = MARK

// ── Colour schemes (mirror tokens.css primitives) ───────────────────────────
// Light uses the deeper golds so the fine detail stays visible on ivory.
type Scheme = { text: string; accent: string; petal: string; gradient?: [string, string, string] }
const schemes: Record<'light' | 'dark' | 'mono', Scheme> = {
  light: { text: '#1E1913', accent: '#7A5E22', petal: '#F0DFB4', gradient: ['#6B4E17', '#9C7A2E', '#C9A24B'] },
  dark: { text: '#F3EADB', accent: '#E2C27A', petal: '#2C241C', gradient: ['#9C7A2E', '#E2C27A', '#F0DFB4'] },
  mono: { text: 'currentColor', accent: 'currentColor', petal: 'none' },
}
const fill = (s: Scheme) => (s.gradient ? 'url(#gp-gold)' : s.accent)
const defs = (s: Scheme) =>
  s.gradient
    ? `<defs><linearGradient id="gp-gold" x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${s.gradient[2]}"/><stop offset=".5" stop-color="${s.gradient[1]}"/><stop offset="1" stop-color="${s.gradient[0]}"/></linearGradient></defs>`
    : ''

const markShapes = (s: Scheme, w = 1) => {
  const f = fill(s)
  const sw = (n: number) => r(n * w)
  return (
    `<path d="${ARCH_OUTER}${CURLS}" fill="none" stroke="${f}" stroke-width="${sw(STROKE.outer)}" stroke-linecap="round"/>` +
    `<path d="${ARCH_INNER}" fill="none" stroke="${f}" stroke-width="${sw(STROKE.inner)}" stroke-linecap="round"/>` +
    `<path d="${ZIG}" fill="none" stroke="${f}" stroke-width="${sw(STROKE.detail)}" stroke-linejoin="round"/>` +
    `<path d="${DOTS_PATH}" fill="${f}"/>` +
    `<path d="${LOTUS_BACK}" fill="${s.petal}" stroke="${f}" stroke-width="${sw(STROKE.petal)}" stroke-linejoin="round"/>` +
    `<path d="${LOTUS_MID}" fill="${s.petal}" stroke="${f}" stroke-width="${sw(STROKE.petal)}" stroke-linejoin="round"/>` +
    `<path d="${LOTUS_FRONT}" fill="${s.petal}" stroke="${f}" stroke-width="${sw(STROKE.petal)}" stroke-linejoin="round"/>` +
    `<path d="${VEINS}" fill="none" stroke="${f}" stroke-width="${sw(STROKE.detail)}" stroke-linecap="round"/>`
  )
}
const svg = (w: number, h: number, title: string, inner: string, viewBox = `0 0 ${w} ${h}`) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${w}" height="${h}" role="img" aria-label="${title}"><title>${title}</title>${inner}</svg>\n`

const TITLE = 'Suvarna Plate'
for (const [name, s] of Object.entries(schemes)) {
  writeFileSync(
    out(`public/brand/logo-${name}.svg`),
    svg(LOGO_W, LOGO_H, TITLE, `${defs(s)}${markShapes(s)}<path d="${word.d}" fill="${s.text}"/><path d="${tag.d}" fill="${s.accent}"/>`),
  )
  writeFileSync(out(`public/brand/mark-${name}.svg`), svg(MARK, MARK, TITLE, `${defs(s)}${markShapes(s)}`))
}

// Stacked lockup (print, packaging, social): mark above gold serif name, a rule with a diamond,
// then the tagline — centred, the way the brand reference sheet shows it.
{
  const W = 520
  const markScale = 2.6
  const markW = MARK * markScale
  const mx = (W - markW) / 2
  const nameY = 222
  const nm = lay(display, NAME, 46, 0, nameY, 0.8)
  const nmX = r((W - (nm.box.x2 - nm.box.x1)) / 2 - nm.box.x1)
  const nmW = nm.box.x2 - nm.box.x1
  const tg = tagline(15, 0, nmW * 0.92, 276)
  const tgX = r((W - (tg.box.x2 - tg.box.x1)) / 2 - tg.box.x1)
  const ruleY = 244
  const half = nmW / 2
  for (const name of ['light', 'dark'] as const) {
    const s = schemes[name]
    const g = s.gradient!
    const inner =
      `<defs><linearGradient id="gp-gold" x1="0" y1="0" x2="0" y2="64" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${g[2]}"/><stop offset=".55" stop-color="${g[1]}"/><stop offset="1" stop-color="${g[0]}"/></linearGradient>` +
      `<linearGradient id="gp-name" x1="0" y1="${nameY - 34}" x2="0" y2="${nameY}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${g[2]}"/><stop offset="1" stop-color="${g[0]}"/></linearGradient></defs>` +
      `${name === 'dark' ? `<rect width="${W}" height="296" fill="#16120E"/>` : ''}` +
      `<g transform="translate(${r(mx)} 6) scale(${markScale})">${markShapes(s)}</g>` +
      `<g transform="translate(${nmX} 0)"><path d="${nm.d}" fill="url(#gp-name)"/></g>` +
      `<path d="M${r(W / 2 - half)} ${ruleY}H${r(W / 2 - 9)}M${r(W / 2 + 9)} ${ruleY}H${r(W / 2 + half)}" stroke="${s.accent}" stroke-width="1.2" stroke-linecap="round"/>` +
      `<path d="M${W / 2} ${ruleY - 4}L${W / 2 + 4.5} ${ruleY}L${W / 2} ${ruleY + 4}L${W / 2 - 4.5} ${ruleY}Z" fill="${s.accent}"/>` +
      `<g transform="translate(${tgX} 0)"><path d="${tg.d}" fill="${s.text}"/></g>`
    writeFileSync(out(`public/brand/logo-stacked-${name}.svg`), svg(W, 296, TITLE, inner))
  }
}

// Favicon: a simplified, bold take on the emblem — fine detail disappears at 16 px, so just one
// thick gold ring and a large solid lotus (dark seams between the petals) on a dark disc.
{
  const k = 1.14
  const [y1, y2] = yRange(P.outer + P.inner + P.centre)
  const dy = r(C - (54 + ((y1 + y2) / 2 - 54) * k))
  const lotus = place(P.outer + mirror(P.outer) + P.inner + mirror(P.inner) + P.centre, k, C, 54, dy)
  writeFileSync(
    out('public/brand/favicon.svg'),
    svg(
      MARK,
      MARK,
      TITLE,
      `${defs(schemes.dark)}<circle cx="32" cy="32" r="32" fill="#16120E"/>` +
        `<circle cx="32" cy="32" r="28.4" fill="none" stroke="url(#gp-gold)" stroke-width="4.4"/>` +
        `<path d="${lotus}" fill="url(#gp-gold)" stroke="#16120E" stroke-width="1.3" stroke-linejoin="round"/>`,
    ),
  )
}

// Text-only masks for <Logo/> (cached, recoloured by CSS): tight crops of each line.
const crop = (bx: Box, pad = 1) => ({ x: r(bx.x1 - pad), y: r(bx.y1 - pad), w: r(bx.x2 - bx.x1 + pad * 2), h: r(bx.y2 - bx.y1 + pad * 2) })
const wc = crop(word.box)
const tc = crop(tag.box)
writeFileSync(out('public/brand/wordmark.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${wc.x} ${wc.y} ${wc.w} ${wc.h}" width="${wc.w}" height="${wc.h}"><path d="${word.d}"/></svg>\n`)
writeFileSync(out('public/brand/tagline.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${tc.x} ${tc.y} ${tc.w} ${tc.h}" width="${tc.w}" height="${tc.h}"><path d="${tag.d}"/></svg>\n`)

// Version stamp for cache-busting: changes whenever the artwork changes, so browsers refetch the
// masks and favicon instead of showing a stale logo.
const VERSION = createHash('sha1').update(word.d + tag.d + ARCH_OUTER + ZIG + LOTUS_FRONT + readFileSync(out('public/brand/favicon.svg'), 'utf8')).digest('hex').slice(0, 8)

// Geometry for the inline React logo and admin/OG graphics.
writeFileSync(
  out('src/components/brand/logo-geometry.ts'),
  `/* Generated by scripts/generate-logo.ts — do not edit by hand. */\n` +
    `export const LOGO_VIEWBOX = { width: ${LOGO_W}, height: ${LOGO_H} } as const\n` +
    `export const MARK_SIZE = ${MARK}\n` +
    `/** Changes with the artwork; append to brand asset URLs to bust browser caches. */\n` +
    `export const LOGO_VERSION = '${VERSION}'\n` +
    `/** Ornate arch + lotus. Stroke the rules/curls, zigzag, petals and veins; fill the dots. */\n` +
    `export const MARK = { archOuter: '${ARCH_OUTER}${CURLS}', archInner: '${ARCH_INNER}', zigzag: '${ZIG}', dots: '${DOTS_PATH}', lotusBack: '${LOTUS_BACK}', lotusMid: '${LOTUS_MID}', lotusFront: '${LOTUS_FRONT}', veins: '${VEINS}', stroke: ${JSON.stringify(STROKE)} } as const\n` +
    `/** Text lines as boxes in the ${LOGO_W}×${LOGO_H} lockup, plus their mask files. */\n` +
    `export const WORDMARK = { x: ${wc.x}, y: ${wc.y}, width: ${wc.w}, height: ${wc.h}, src: '/brand/wordmark.svg?v=${VERSION}' } as const\n` +
    `export const TAGLINE = { x: ${tc.x}, y: ${tc.y}, width: ${tc.w}, height: ${tc.h}, src: '/brand/tagline.svg?v=${VERSION}' } as const\n` +
    `export const WORDMARK_PATH = '${word.d}'\n` +
    `export const TAGLINE_PATH = '${tag.d}'\n`,
)

console.log(`✓ Logo generated (${LOGO_W}×${LOGO_H}) → public/brand/ + src/components/brand/logo-geometry.ts`)
