'use client'

import NextLink from 'next/link'
import { usePathname } from 'next/navigation'

import { LogoMark } from '@/components/brand/Logo'
import { CalendarIcon, PhoneIcon, WhatsAppIcon } from '@/components/ui/icons'
import { cn } from '@/lib/cn'

const itemClass = 'flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-medium'

/** Phones only: the four things a visitor comes to do, within thumb reach. */
export function MobileDock({ callHref, whatsappHref, phone }: { callHref: string; whatsappHref: string; phone: string }) {
  const path = usePathname()
  const pages = [
    { href: '/menus', label: 'Menus', icon: <LogoMark mono className="size-6" /> },
    { href: '/occasions', label: 'Occasions', icon: <CalendarIcon className="size-5" /> },
  ]
  return (
    <nav
      data-mobile-contact
      aria-label="Quick actions"
      className="fixed inset-x-0 bottom-0 z-(--z-sticky) grid grid-cols-4 items-center border-t border-border-accent bg-surface-raised px-2 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] md:hidden"
    >
      {pages.map((p) => {
        const active = path === p.href || path.startsWith(`${p.href}/`)
        return (
          <NextLink
            key={p.href}
            href={p.href}
            aria-current={active ? 'page' : undefined}
            className={cn(itemClass, active ? 'text-accent' : 'text-text-muted')}
          >
            <span className="grid h-6 place-items-center">{p.icon}</span>
            {p.label}
          </NextLink>
        )
      })}
      <a href={callHref} aria-label={`Call ${phone}`} data-analytics="call_click" className={cn(itemClass, 'text-text-muted')}>
        <span className="grid h-6 place-items-center">
          <PhoneIcon className="size-5" />
        </span>
        Call
      </a>
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        data-analytics="whatsapp_click"
        className={cn(itemClass, 'min-h-12 rounded-lg bg-secondary-fill text-on-secondary')}
      >
        <span className="grid h-5 place-items-center">
          <WhatsAppIcon className="size-5" />
        </span>
        WhatsApp
      </a>
    </nav>
  )
}
