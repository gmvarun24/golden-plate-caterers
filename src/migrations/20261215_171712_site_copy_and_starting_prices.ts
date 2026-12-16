import { randomUUID } from 'node:crypto'

import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Frozen copy: a migration must not change if the app's defaults change later.
const DEFAULT_HOW_IT_WORKS = [
  {
    title: 'Browse',
    body: 'Explore menus by occasion, cuisine, diet and budget, with a starting price per plate on every menu.',
  },
  {
    title: 'Customise',
    body: 'Choose dishes section by section, add live counters or staff, and watch your estimate update.',
  },
  { title: 'Get your reference', body: 'Send your selection and receive your quote reference instantly.' },
  {
    title: 'We call you',
    body: 'Our team calls to fine-tune the menu and confirm the final price. No online payment, ever.',
  },
]

// Written to be safe on a database that was partly built in dev (schema push) mode:
// every step is skipped when what it creates already exists.
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE IF NOT EXISTS "site_settings_how_it_works" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"body" varchar NOT NULL
  );
  
  ALTER TABLE "site_settings" ALTER COLUMN "pricing_disclaimer" SET DEFAULT 'Prices shown are starting prices. Your final price is confirmed on a call.';
  ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "about_eyebrow" varchar DEFAULT 'About us';
  ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "about_title" varchar DEFAULT 'One name. Every *plate*.';
  ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "about_lead" varchar DEFAULT '{brand} was founded with a simple idea: planning food for a family occasion should feel as warm as the occasion itself.';
  ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "about_body" varchar DEFAULT 'We work with a small circle of trusted kitchens, each chosen for what it does best — sattvik Udupi feasts, coastal seafood, Chettinad spice, Jain cooking. You only ever deal with us: one team that plans your menu, tastes it, prices it honestly and takes responsibility on the day.
  
  Every menu on this site can be customised dish by dish, with a starting price that updates as you choose. When you’re ready, send it to us — we’ll call, talk it through and confirm everything in person. No online payment, no surprises.';
  ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "show_testimonials" boolean DEFAULT false;
  ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "testimonials_teaser_heading" varchar DEFAULT 'Beautiful celebrations deserve beautiful words.';
  ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "testimonials_teaser_body" varchar DEFAULT 'Heartwarming experiences and kind words from our celebrations will be shared here soon.';
  DO $$ BEGIN
    ALTER TABLE "site_settings_how_it_works" ADD CONSTRAINT "site_settings_how_it_works_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;
  CREATE INDEX IF NOT EXISTS "site_settings_how_it_works_order_idx" ON "site_settings_how_it_works" USING btree ("_order");
  CREATE INDEX IF NOT EXISTS "site_settings_how_it_works_parent_id_idx" ON "site_settings_how_it_works" USING btree ("_parent_id");

  -- Existing sites: carry the old disclaimer forward and copy the default steps in, so the admin shows them.
  UPDATE "site_settings" SET "pricing_disclaimer" = 'Prices shown are starting prices. Your final price is confirmed on a call.'
    WHERE "pricing_disclaimer" = 'Indicative estimate — final price confirmed on call.';`)
  const [settings] = (await db.execute(sql`SELECT "id" FROM "site_settings" LIMIT 1`)).rows as {
    id: number
  }[]
  const [existing] = (
    await db.execute(sql`SELECT count(*)::int AS "count" FROM "site_settings_how_it_works"`)
  ).rows as { count: number }[]
  if (settings && existing?.count === 0) {
    for (const [i, step] of DEFAULT_HOW_IT_WORKS.entries()) {
      await db.execute(sql`
        INSERT INTO "site_settings_how_it_works" ("_order", "_parent_id", "id", "title", "body")
        VALUES (${i + 1}, ${settings.id}, ${randomUUID().replace(/-/g, '').slice(0, 24)}, ${step.title}, ${step.body})`)
    }
  }
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings_how_it_works" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "site_settings_how_it_works" CASCADE;
  ALTER TABLE "site_settings" ALTER COLUMN "pricing_disclaimer" SET DEFAULT 'Indicative estimate — final price confirmed on call.';
  ALTER TABLE "site_settings" DROP COLUMN "about_eyebrow";
  ALTER TABLE "site_settings" DROP COLUMN "about_title";
  ALTER TABLE "site_settings" DROP COLUMN "about_lead";
  ALTER TABLE "site_settings" DROP COLUMN "about_body";
  ALTER TABLE "site_settings" DROP COLUMN "show_testimonials";
  ALTER TABLE "site_settings" DROP COLUMN "testimonials_teaser_heading";
  ALTER TABLE "site_settings" DROP COLUMN "testimonials_teaser_body";`)
}
