/* Brand graphics for the Payload admin (login screen + nav). Fixed colours because the admin
 * panel does not load the public design tokens. */
import { LOGO_VIEWBOX, MARK, MARK_SIZE, TAGLINE_PATH, WORDMARK_PATH } from './logo-geometry'

const Mark = ({ id }: { id: string }) => {
  const petal = { fill: '#2C241C', stroke: `url(#${id})`, strokeWidth: MARK.stroke.petal, strokeLinejoin: 'round' as const }
  return (
    <>
      <defs>
        <linearGradient id={id} x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#F0DFB4" />
          <stop offset=".5" stopColor="#E2C27A" />
          <stop offset="1" stopColor="#9C7A2E" />
        </linearGradient>
      </defs>
      <path d={MARK.archOuter} fill="none" stroke={`url(#${id})`} strokeWidth={MARK.stroke.outer} strokeLinecap="round" />
      <path d={MARK.archInner} fill="none" stroke={`url(#${id})`} strokeWidth={MARK.stroke.inner} strokeLinecap="round" />
      <path d={MARK.zigzag} fill="none" stroke={`url(#${id})`} strokeWidth={MARK.stroke.detail} strokeLinejoin="round" />
      <path d={MARK.dots} fill={`url(#${id})`} />
      <path d={MARK.lotusBack} {...petal} />
      <path d={MARK.lotusMid} {...petal} />
      <path d={MARK.lotusFront} {...petal} />
      <path d={MARK.veins} fill="none" stroke={`url(#${id})`} strokeWidth={MARK.stroke.detail} strokeLinecap="round" />
    </>
  )
}

export function AdminLogo() {
  return (
    <svg
      viewBox={`0 0 ${LOGO_VIEWBOX.width} ${LOGO_VIEWBOX.height}`}
      width={280}
      role="img"
      aria-label="Suvarna Plate"
      style={{ color: 'var(--theme-text)', maxWidth: '100%', height: 'auto' }}
    >
      <Mark id="gp-admin-logo" />
      <path d={WORDMARK_PATH} fill="currentColor" />
      <path d={TAGLINE_PATH} fill="#C9A24B" />
    </svg>
  )
}

export function AdminIcon() {
  return (
    <svg viewBox={`0 0 ${MARK_SIZE} ${MARK_SIZE}`} width={28} height={28} aria-hidden="true">
      <Mark id="gp-admin-icon" />
    </svg>
  )
}
