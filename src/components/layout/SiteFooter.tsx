import NextLink from 'next/link'

import { Logo } from '@/components/brand/Logo'
import { InstallAppButton } from '@/components/pwa/InstallAppButton'
import { Button } from '@/components/ui/Button'
import { EmailMenu } from '@/components/ui/EmailMenu'
import { Link } from '@/components/ui/Link'
import { getBrand } from '@/lib/brand/get-brand'
import { telHref, whatsappHref } from '@/lib/contact'

import { FOOTER_NAV } from './nav'

const SOCIAL_LABEL: Record<string, string> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  youtube: 'YouTube',
  x: 'X',
  linkedin: 'LinkedIn',
  pinterest: 'Pinterest',
}

/** Follows the site theme. Two tiers sharing the header's left and right edges: the tagline and
 * ways to reach us on top, then brand, link columns and hours on one grid. */
export async function SiteFooter() {
  const brand = await getBrand()
  const year = new Date().getFullYear()
  return (
    <footer className="relative overflow-hidden border-t border-border bg-surface-sunken pb-28 md:pb-0">
      <div aria-hidden="true" className="h-px w-full bg-gradient-gold opacity-70" />

      <div className="container-wide">
        <div className="flex flex-col gap-10 border-b border-border py-14 md:py-16 lg:flex-row lg:items-end lg:justify-between">
          <p className="max-w-[14ch] font-display text-4xl leading-tight text-balance text-text lg:text-5xl">
            {brand.tagline}
          </p>
          <div className="flex flex-col items-start gap-4 lg:items-end">
            <h2 className="eyebrow text-text-muted">Talk to us</h2>
            <a
              href={telHref(brand.contact.phone)}
              data-analytics="call_click"
              className="font-display text-3xl whitespace-nowrap hover:text-accent lg:text-4xl"
            >
              {brand.contact.phone}
            </a>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm lg:justify-end">
              <EmailMenu email={brand.contact.email} className="text-left break-all hover:text-accent">
                {brand.contact.email}
              </EmailMenu>
              <Button asChild variant="secondary" size="sm">
                <a
                  href={whatsappHref(brand.contact.whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-analytics="whatsapp_click"
                >
                  WhatsApp us
                </a>
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-8 gap-y-12 py-14 md:grid-cols-[1fr_1fr_auto] lg:grid-cols-[2fr_1fr_1fr_auto]">
          <div className="col-span-2 flex flex-col items-start gap-5 md:col-span-3 lg:col-span-1">
            <NextLink href="/" aria-label={`${brand.name} — home`} data-cursor-label="Namaskara · Go home">
              <Logo className="h-12 w-auto sm:h-14" title={brand.name} />
            </NextLink>
            <p className="text-sm text-text-muted">{brand.serviceArea}</p>
            <div className="text-sm">
              <InstallAppButton appName={brand.shortName} />
            </div>
          </div>

          {Object.entries(FOOTER_NAV).map(([group, links]) => (
            <nav key={group} aria-label={group}>
              <h2 className="eyebrow mb-4 text-text-muted">{group}</h2>
              <ul className="flex flex-col gap-3 text-sm">
                {links.map((l) => (
                  <li key={l.href}>
                    <Link variant="nav" href={l.href}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="col-span-2 text-sm md:col-span-1">
            <h2 className="eyebrow mb-4 text-text-muted">Hours</h2>
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3">
              {brand.hours.map((h) => (
                <div key={h.days} className="contents">
                  <dt className="whitespace-nowrap text-text-muted">{h.days}</dt>
                  <dd className="whitespace-nowrap">{h.hours}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="container-wide flex flex-col gap-3 py-6 text-sm text-text-muted md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {brand.name}.
          </p>
          {brand.socials.length > 0 && (
            <ul className="flex gap-5">
              {brand.socials.map((s) => (
                <li key={s.platform}>
                  <Link variant="nav" href={s.url}>
                    {SOCIAL_LABEL[s.platform] ?? s.platform}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </footer>
  )
}
