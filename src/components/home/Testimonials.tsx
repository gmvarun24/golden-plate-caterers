import NextLink from 'next/link'

import { buttonVariants } from '@/components/ui/Button'
import { MediaImage } from '@/components/catalog/MediaImage'
import { LockIcon } from '@/components/ui/icons'
import type { PublicImage } from '@/lib/data/types'
import { cn } from '@/lib/cn'

import { SectionHeading } from './SectionHeading'

type Testimonial = { quote: string; name: string; occasion: string; area: string }

type Props = {
  items: Testimonial[]
  /** Site Settings → Testimonials → "Show testimonials". Off shows the locked teaser. */
  visible: boolean
  teaser: { heading: string; body: string }
  /** Food photo shown softly blurred behind the locked panel. */
  image?: PublicImage | null
}

export function Testimonials({ items, visible, teaser, image = null }: Props) {
  if (!visible || items.length === 0) return <TestimonialsTeaser {...teaser} image={image} />
  return (
    <section aria-labelledby="testimonials-title" className="py-(--spacing-section)">
      <div className="container-wide flex flex-col gap-14">
        <SectionHeading id="testimonials-title" eyebrow="Kind words" title="What our guests say" />
        <ul className="grid gap-6 md:grid-cols-2">
          {items.map((t) => (
            <li key={t.name}>
              <figure className="flex h-full flex-col justify-between gap-8 rounded-md border border-border bg-surface p-8 shadow-sm">
                <blockquote className="relative font-display text-2xl leading-snug">
                  <span
                    aria-hidden="true"
                    className="absolute -top-6 -left-1 font-display text-5xl leading-none text-accent-fill"
                  >
                    “
                  </span>
                  <p className="relative">{t.quote}</p>
                </blockquote>
                <figcaption className="flex flex-col text-sm">
                  <span className="font-medium">{t.name}</span>
                  <span className="text-text-muted">{[t.occasion, t.area].filter(Boolean).join(' · ')}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/**
 * Locked state: blank quote cards behind a frosted panel. The cards hold no text at all, so no
 * placeholder review ever reaches the page, its HTML or search engines.
 */
function TestimonialsTeaser({
  heading,
  body,
  image,
}: {
  heading: string
  body: string
  image: PublicImage | null
}) {
  return (
    <section aria-labelledby="testimonials-title" className="py-(--spacing-section)">
      <div className="container-wide flex flex-col gap-14">
        <SectionHeading id="testimonials-title" eyebrow="Kind words" title="Stories from our tables" className="max-lg:!flex-col max-lg:!items-center max-lg:text-center max-lg:[&>div]:items-center" />
        <div className="relative isolate overflow-hidden rounded-md">
          {image && (
            <div aria-hidden="true" className="blur-2xl absolute inset-0 -z-10 scale-110 saturate-125">
              <MediaImage image={image} variant="card" sizes="40vw" />
            </div>
          )}
          <ul aria-hidden="true" className="grid gap-6 p-4 blur-[3px] select-none max-md:hidden md:grid-cols-2 md:p-6">
            {[0, 1, 2, 3].map((i) => (
              <li
                key={i}
                className={cn(
                  'h-full flex-col gap-6 rounded-md border border-border bg-surface/50 p-8 shadow-sm',
                  i < 2 ? 'flex' : 'hidden md:flex', // two blank cards are enough on phones
                )}
              >
                <span className="font-display text-5xl leading-none text-accent-fill">“</span>
                <div className="flex flex-col gap-3">
                  <span className="h-3 w-full rounded-full bg-surface-sunken" />
                  <span className="h-3 w-11/12 rounded-full bg-surface-sunken" />
                  <span
                    className={
                      i % 2
                        ? 'h-3 w-2/3 rounded-full bg-surface-sunken'
                        : 'h-3 w-4/5 rounded-full bg-surface-sunken'
                    }
                  />
                </div>
                <div className="mt-2 flex flex-col gap-2">
                  <span className="h-2.5 w-24 rounded-full bg-surface-sunken" />
                  <span className="h-2.5 w-36 rounded-full bg-surface-sunken" />
                </div>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-center bg-bg/45 p-5 backdrop-blur-md md:absolute md:inset-0 md:p-6">
            <div className="flex w-full max-w-md flex-col items-center gap-5 rounded-md border border-border bg-surface-raised px-6 py-10 md:px-8 text-center shadow-lg">
              <span className="flex size-14 items-center justify-center rounded-full border border-accent-fill/60 text-2xl text-accent">
                <LockIcon />
              </span>
              <p className="eyebrow text-accent">Unveiling soon</p>
              <p className="font-display text-2xl leading-snug text-balance md:text-3xl">{heading}</p>
              <p className="text-balance text-text-muted">{body}</p>
              <NextLink href="/contact" className={cn(buttonVariants({ size: 'lg' }), 'max-w-full max-[22rem]:px-5 max-[22rem]:text-sm')}>
                Plan your event with us
              </NextLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
