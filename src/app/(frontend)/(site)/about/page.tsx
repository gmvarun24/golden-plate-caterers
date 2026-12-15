import type { Metadata } from 'next'
import NextLink from 'next/link'

import { LogoMark } from '@/components/brand/Logo'
import { Emphasis } from '@/components/home/Emphasis'
import { HowItWorks } from '@/components/home/HowItWorks'
import { WhyChooseUs } from '@/components/home/WhyChooseUs'
import { PageHeader } from '@/components/layout/PageHeader'
import { buttonVariants } from '@/components/ui/Button'
import { getBrand } from '@/lib/brand/get-brand'
import { getSiteContent } from '@/lib/data/site'

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'Suvarna Plate brings the finest kitchens together under one name — curated menus, honest pricing and polished service.',
  alternates: { canonical: '/about' },
}

export default async function AboutPage() {
  const [brand, site] = await Promise.all([getBrand(), getSiteContent()])
  return (
    <>
      <div className="container-wide grid gap-12 pt-12 pb-(--spacing-section) md:pt-16 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <PageHeader
            eyebrow={site.about.eyebrow}
            title={<Emphasis text={site.about.title} />}
            lead={site.about.lead.replaceAll('{brand}', brand.name)}
          />
          <div className="mt-10 flex max-w-prose flex-col gap-5 text-lg text-text-muted">
            {site.about.body
              .split(/\n\s*\n/)
              .map((p) => p.trim())
              .filter(Boolean)
              .map((p, i) => (
                <p key={i}>{p.replaceAll('{brand}', brand.name)}</p>
              ))}
          </div>
          <NextLink href="/menus" className={`${buttonVariants({ size: 'lg' })} mt-10`}>
            Explore menus
          </NextLink>
        </div>
        <div className="flex items-center justify-center lg:col-span-5">
          <LogoMark className="size-64 opacity-90 md:size-80" />
        </div>
      </div>
      <WhyChooseUs items={site.whyChooseUs} />
      <HowItWorks steps={site.howItWorks} />
    </>
  )
}
