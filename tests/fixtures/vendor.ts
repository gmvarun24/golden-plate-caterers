import type { Payload } from 'payload'

/**
 * A made-up partner kitchen for the vendor-isolation tests. The real catalogue has no vendor
 * data yet, so the tests attach this one (and a cost price) to every menu, then check that
 * none of it ever reaches a public page or API.
 */
export const TEST_VENDOR = {
  code: 'V9876',
  name: 'Testwala Partner Kitchens',
  contactPerson: 'Tess Tvendor',
  phone: '+91 90000 99999',
  email: 'partner@vendor-test.example',
  notes: 'Test fixture: must never appear publicly.',
}
export const VENDOR_STRINGS = [
  TEST_VENDOR.name,
  TEST_VENDOR.code,
  TEST_VENDOR.contactPerson,
  TEST_VENDOR.phone,
  TEST_VENDOR.email,
]

export async function attachTestVendor(payload: Payload) {
  const existing = await payload.find({
    collection: 'vendors',
    where: { code: { equals: TEST_VENDOR.code } },
    overrideAccess: true,
  })
  const vendor =
    existing.docs[0] ??
    (await payload.create({
      collection: 'vendors',
      data: { ...TEST_VENDOR, active: true },
      overrideAccess: true,
    }))
  await payload.update({
    collection: 'packages',
    where: {},
    data: { vendor: vendor.id, costPricePerPlate: 123 },
    overrideAccess: true,
  })
}
