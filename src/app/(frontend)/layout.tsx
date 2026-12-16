import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'

import { LOGO_VERSION } from '@/components/brand/logo-geometry'
import { ServiceWorker } from '@/components/pwa/ServiceWorker'
import { ThemeProvider } from '@/components/theme/ThemeProvider'
import { Toaster } from '@/components/ui/Toaster'
import { getBrand } from '@/lib/brand/get-brand'
import { serverEnv } from '@/lib/env'
import { fontVariables } from '@/styles/fonts'
import '@/styles/globals.css'

export async function generateMetadata(): Promise<Metadata> {
  const brand = await getBrand()
  return {
    metadataBase: new URL(serverEnv.NEXT_PUBLIC_SITE_URL),
    title: { default: `${brand.name} — ${brand.tagline}`, template: `%s · ${brand.shortName}` },
    description: `${brand.name}: premium event catering. Weddings, receptions, house-warmings, birthdays and corporate events.`,
    applicationName: brand.name,
    icons: {
      // The bundled favicon gets a version stamp so tabs pick up logo changes; uploaded ones keep their URL.
      icon: [
        {
          url: brand.logo.favicon.startsWith('/brand/')
            ? `${brand.logo.favicon}?v=${LOGO_VERSION}`
            : brand.logo.favicon,
          type: 'image/svg+xml',
        },
      ],
      apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180' }],
    },
    // Launch full-screen from the iOS home screen, like the manifest's `display: standalone`.
    // `black-translucent`: the page starts at the very top of the screen, under the status bar, and
    // env(safe-area-inset-top) is the status bar's height, which the sticky header pads by. With
    // `default`, the installed app can place the stuck header below the status bar after the first
    // scroll while content still scrolls up behind the clock.
    appleWebApp: { capable: true, title: brand.shortName, statusBarStyle: 'black-translucent' },
  }
}

export const viewport: Viewport = {
  // Matches --color-bg in each theme (browser chrome on mobile).
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f8f3ea' },
    { media: '(prefers-color-scheme: dark)', color: '#16120e' },
  ],
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export default function FrontendLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={fontVariables} suppressHydrationWarning>
      <head>
        {/* Before first paint: enable entrance animations only if motion is welcome. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion-ready')}catch(e){}`,
          }}
        />
      </head>
      {/* Browser extensions add attributes to <body> before React loads; this covers that element's attributes only. */}
      <body suppressHydrationWarning>
        <ThemeProvider>
          <a
            href="#main"
            className="sr-only-focusable fixed top-3 left-3 z-(--z-transition) rounded-full bg-accent-fill px-5 py-3 font-medium text-on-accent"
          >
            Skip to content
          </a>
          {children}
          <Toaster />
          <ServiceWorker />
        </ThemeProvider>
      </body>
    </html>
  )
}
