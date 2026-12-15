import { useId, type CSSProperties } from 'react'

import { cn } from '@/lib/cn'

import { LOGO_VIEWBOX, MARK, MARK_SIZE, TAGLINE, WORDMARK } from './logo-geometry'

/** Lotus framed by an ornate temple arch: gold rules, zigzag, dots, curls, layered petals. */
function MarkShapes({ gradientId, mono }: { gradientId: string; mono?: boolean }) {
  const paint = mono ? 'currentColor' : `url(#${gradientId})`
  // Petals are filled opaque (champagne on ivory, walnut on espresso) so front petals hide the back ones.
  const petal = mono ? 'none' : 'light-dark(var(--palette-champagne), var(--palette-walnut))'
  const petalProps = { stroke: paint, strokeWidth: MARK.stroke.petal, strokeLinejoin: 'round' as const, style: { fill: petal } }
  return (
    <>
      {!mono && (
        <defs>
          <linearGradient id={gradientId} x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
            {/* Deeper golds on ivory so the fine detail stays visible; champagne golds on espresso. */}
            <stop offset="0" style={{ stopColor: 'light-dark(var(--palette-gold-500), var(--palette-champagne))' }} />
            <stop offset=".5" style={{ stopColor: 'light-dark(var(--palette-gold-600), var(--palette-gold-400))' }} />
            <stop offset="1" style={{ stopColor: 'light-dark(var(--palette-gold-700), var(--palette-gold-600))' }} />
          </linearGradient>
        </defs>
      )}
      <path d={MARK.archOuter} fill="none" stroke={paint} strokeWidth={MARK.stroke.outer} strokeLinecap="round" />
      <path d={MARK.archInner} fill="none" stroke={paint} strokeWidth={MARK.stroke.inner} strokeLinecap="round" />
      <path d={MARK.zigzag} fill="none" stroke={paint} strokeWidth={MARK.stroke.detail} strokeLinejoin="round" />
      <path d={MARK.dots} fill={paint} />
      <path d={MARK.lotusBack} {...petalProps} />
      <path d={MARK.lotusMid} {...petalProps} />
      <path d={MARK.lotusFront} {...petalProps} />
      <path d={MARK.veins} fill="none" stroke={paint} strokeWidth={MARK.stroke.detail} strokeLinecap="round" />
    </>
  )
}

type LogoProps = {
  className?: string
  style?: CSSProperties
  /** Single-colour version (uses currentColor for everything). */
  mono?: boolean
  /** Accessible name; defaults to the full brand name. */
  title?: string
}

const mask = (src: string): CSSProperties => ({
  maskImage: `url(${src})`,
  WebkitMaskImage: `url(${src})`,
  maskSize: '100% 100%',
  WebkitMaskSize: '100% 100%',
  maskRepeat: 'no-repeat',
  WebkitMaskRepeat: 'no-repeat',
})

/**
 * Full lockup. The mark is inline SVG (tiny); "SUVARNA PLATE" and the tagline are cached
 * single-colour SVGs used as CSS masks, coloured by tokens (text colour + gold), so the logo
 * follows the theme without inlining kilobytes of glyph paths. Size with `className="h-10"`.
 */
export function Logo({ mono, title = 'Suvarna Plate', className, style }: LogoProps) {
  const gradientId = `gp-gold-${useId().replace(/:/g, '')}`
  const { width: W, height: H } = LOGO_VIEWBOX
  // Everything is positioned in % of the lockup box, whose size comes from its height + aspect ratio.
  const box = (b: { x: number; y: number; width: number; height: number }): CSSProperties => ({
    position: 'absolute',
    left: `${(b.x / W) * 100}%`,
    top: `${(b.y / H) * 100}%`,
    width: `${(b.width / W) * 100}%`,
    height: `${(b.height / H) * 100}%`,
  })
  return (
    <span
      role="img"
      aria-label={title}
      className={cn('relative inline-block shrink-0 text-text', className)}
      style={{ aspectRatio: `${W} / ${H}`, ...style }}
    >
      <svg
        viewBox={`0 0 ${MARK_SIZE} ${MARK_SIZE}`}
        aria-hidden="true"
        className="absolute top-0 left-0 h-full"
        style={{ width: `${(MARK_SIZE / W) * 100}%` }}
      >
        <MarkShapes gradientId={gradientId} mono={mono} />
      </svg>
      <span aria-hidden="true" className="bg-current" style={{ ...box(WORDMARK), ...mask(WORDMARK.src) }} />
      <span
        aria-hidden="true"
        className={mono ? 'bg-current' : 'bg-accent'}
        style={{ ...box(TAGLINE), ...mask(TAGLINE.src) }}
      />
    </span>
  )
}

/** The monogram on its own (compact header, loaders, empty states). */
export function LogoMark({ mono, title, className, style }: LogoProps) {
  const gradientId = `gp-mark-${useId().replace(/:/g, '')}`
  return (
    <svg
      viewBox={`0 0 ${MARK_SIZE} ${MARK_SIZE}`}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className={cn('text-accent', className)}
      style={style}
    >
      <MarkShapes gradientId={gradientId} mono={mono} />
    </svg>
  )
}
