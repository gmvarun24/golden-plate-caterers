import type { Metadata } from 'next'

import { OccasionCard } from '@/components/catalog/OccasionCard'
import { getEventTypes } from '@/lib/data/catalog'

export const metadata: Metadata = {
  title: 'Occasions We Cater',
  description: 'Catering for weddings, receptions, Gruhapravesha, naming ceremonies, birthdays, anniversaries, parties and corporate events.',
  alternates: { canonical: '/occasions' },
}

export default async function OccasionsPage() {
  const events = await getEventTypes()
  return (
    <div className="container-wide flex flex-col gap-12 pt-12 pb-(--spacing-section) md:pt-16">
      <header className="flex max-w-3xl flex-col gap-4">
        <p className="eyebrow text-accent max-md:hidden">Occasions</p>
        <h1 className="text-5xl leading-tight tracking-display">
          Whatever you&rsquo;re <em className="text-accent-display italic">celebrating</em>
        </h1>
        <p className="text-lg text-text-muted">Pick an occasion to see menus planned around it — with prices for your guest count.</p>
      </header>
      <ul className="grid gap-5 max-sm:grid-cols-2 max-sm:gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {events.map((e, i) => (
          <li key={e.slug} className={i === 0 ? 'max-sm:col-span-2' : undefined}>
            <OccasionCard event={e} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw" className={i === 0 ? 'max-sm:aspect-[4/3]' : 'max-sm:[&_h3]:text-xl max-sm:[&_p]:hidden max-sm:[&>div:last-child]:p-3'} />
          </li>
        ))}
      </ul>
    </div>
  )
}
