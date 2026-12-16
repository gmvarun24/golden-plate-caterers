import { getBrand } from '@/lib/brand/get-brand'
import { telHref, whatsappHref } from '@/lib/contact'

import { MobileDock } from './MobileDock'

/** Bottom dock on phones (hidden from md up). */
export async function MobileContactBar() {
  const brand = await getBrand()
  return (
    <MobileDock
      phone={brand.contact.phone}
      callHref={telHref(brand.contact.phone)}
      whatsappHref={whatsappHref(brand.contact.whatsapp, `Hi ${brand.name}, I'd like to plan catering for an event.`)}
    />
  )
}
