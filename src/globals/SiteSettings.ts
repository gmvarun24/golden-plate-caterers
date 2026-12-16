import type { GlobalConfig } from 'payload'
import { revalidateTag } from 'next/cache'

import { isAdmin } from '@/access/roles'

import { DEFAULT_ABOUT, DEFAULT_HOW_IT_WORKS, DEFAULT_TESTIMONIALS_TEASER } from './site-defaults'

export { DEFAULT_ABOUT, DEFAULT_HOW_IT_WORKS, DEFAULT_TESTIMONIALS_TEASER }

export const SITE_SETTINGS_TAG = 'site-settings'

export const DEFAULT_PRICING_DISCLAIMER =
  'Prices shown are starting prices. Your final price is confirmed on a chat or call.'

/** Homepage copy, FAQ, testimonials, SEO defaults and the pricing disclaimer. */
export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  admin: { group: 'Settings' },
  access: { read: isAdmin, update: isAdmin },
  hooks: {
    afterChange: [
      () => {
        try {
          revalidateTag(SITE_SETTINGS_TAG, { expire: 0 })
        } catch {
          /* not running inside Next.js (e.g. seed script) */
        }
      },
    ],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Homepage',
          description: 'Text on the home page, top to bottom. Changes go live within a minute of saving.',
          fields: [
            {
              name: 'hero',
              type: 'group',
              fields: [
                { name: 'eyebrow', type: 'text', defaultValue: 'Event catering' },
                {
                  name: 'headline',
                  type: 'text',
                  defaultValue: 'Every occasion, served *in gold*.',
                  admin: { description: 'Wrap words in *asterisks* to set them in gold italics.' },
                },
                {
                  name: 'subheadline',
                  type: 'textarea',
                  defaultValue:
                    'From Gruhapravesha breakfasts to wedding receptions for a thousand — curated menus you can shape plate by plate, with a live price as you go.',
                },
                {
                  name: 'image',
                  type: 'upload',
                  relationTo: 'media',
                  admin: {
                    description:
                      'Shown in the round gold plate. Pick a dish that reads well in a circle, e.g. a thali from above. Empty = the first featured menu’s photo.',
                  },
                },
              ],
            },
            {
              name: 'whyChooseUs',
              type: 'array',
              labels: { singular: 'Reason', plural: 'Why choose us' },
              maxRows: 6,
              fields: [
                { name: 'title', type: 'text', required: true },
                { name: 'body', type: 'textarea', required: true },
              ],
            },
            {
              name: 'howItWorks',
              type: 'array',
              label: 'How it works',
              labels: { singular: 'Step', plural: 'Steps' },
              minRows: 2,
              maxRows: 6,
              defaultValue: DEFAULT_HOW_IT_WORKS,
              admin: { description: 'The numbered steps on the home and About pages. Drag to reorder.' },
              fields: [
                { name: 'title', type: 'text', required: true },
                { name: 'body', type: 'textarea', required: true },
              ],
            },
            {
              name: 'finalCta',
              type: 'group',
              label: 'Final call to action',
              fields: [
                { name: 'headline', type: 'text', defaultValue: 'Let’s plan your menu *together*.' },
                {
                  name: 'body',
                  type: 'textarea',
                  defaultValue: 'Call, WhatsApp or send an enquiry — we reply within one business day.',
                },
              ],
            },
          ],
        },
        {
          label: 'About page',
          description: 'The story on /about.',
          fields: [
            {
              name: 'about',
              type: 'group',
              label: false,
              fields: [
                {
                  name: 'eyebrow',
                  type: 'text',
                  defaultValue: DEFAULT_ABOUT.eyebrow,
                  admin: { description: 'Small gold label above the title.' },
                },
                {
                  name: 'title',
                  type: 'text',
                  defaultValue: DEFAULT_ABOUT.title,
                  admin: { description: 'Wrap words in *asterisks* to set them in gold italics.' },
                },
                {
                  name: 'lead',
                  type: 'textarea',
                  defaultValue: DEFAULT_ABOUT.lead,
                  admin: { description: 'The opening sentence. {brand} is replaced with your brand name.' },
                },
                {
                  name: 'body',
                  type: 'textarea',
                  defaultValue: DEFAULT_ABOUT.body,
                  admin: { rows: 8, description: 'Leave an empty line between paragraphs.' },
                },
              ],
            },
          ],
        },
        {
          label: 'FAQ',
          description:
            'The first four questions appear on the home page; all of them are on /faq. Drag to reorder.',
          fields: [
            {
              name: 'faq',
              type: 'array',
              labels: { singular: 'Question', plural: 'FAQ' },
              fields: [
                { name: 'question', type: 'text', required: true },
                { name: 'answer', type: 'textarea', required: true },
              ],
            },
          ],
        },
        {
          label: 'Testimonials',
          description:
            'Customer reviews. Until you switch them on, the home page shows an “Unveiling soon” panel.',
          fields: [
            {
              name: 'showTestimonials',
              type: 'checkbox',
              defaultValue: false,
              label: 'Show testimonials on the homepage',
              admin: {
                description:
                  'Leave off to show an “Unveiling soon” panel instead. Turn on once the quotes below are real customer reviews.',
              },
            },
            {
              name: 'testimonialsTeaser',
              type: 'group',
              label: '“Unveiling soon” panel',
              admin: {
                condition: (data) => !data?.showTestimonials,
                description: 'Shown while testimonials are switched off.',
              },
              fields: [
                { name: 'heading', type: 'text', defaultValue: DEFAULT_TESTIMONIALS_TEASER.heading },
                { name: 'body', type: 'textarea', defaultValue: DEFAULT_TESTIMONIALS_TEASER.body },
              ],
            },
            {
              name: 'testimonials',
              type: 'array',
              labels: { singular: 'Review', plural: 'Reviews' },
              fields: [
                { name: 'quote', type: 'textarea', required: true },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'name',
                      type: 'text',
                      required: true,
                      admin: { description: 'First name + initial is enough.' },
                    },
                    { name: 'occasion', type: 'text' },
                    { name: 'area', type: 'text' },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'SEO & legal',
          description:
            'How the site appears in Google and link previews, and the note shown under every price.',
          fields: [
            {
              name: 'seo',
              type: 'group',
              label: 'SEO defaults',
              fields: [
                { name: 'title', type: 'text', maxLength: 70 },
                { name: 'description', type: 'textarea', maxLength: 170 },
                { name: 'image', type: 'upload', relationTo: 'media' },
              ],
            },
            {
              name: 'pricingDisclaimer',
              type: 'text',
              defaultValue: DEFAULT_PRICING_DISCLAIMER,
              admin: { description: 'Shown under every price estimate.' },
            },
          ],
        },
      ],
    },
  ],
}
