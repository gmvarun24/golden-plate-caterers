import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" ALTER COLUMN "about_body" SET DEFAULT 'We work with a small circle of trusted kitchens, each chosen for what it does best — sattvik Udupi feasts, coastal seafood, Chettinad spice, Jain cooking. You only ever deal with us: one team that plans your menu, tastes it, prices it honestly and takes responsibility on the day.
  
  Every menu on this site can be customised dish by dish, with a starting price that updates as you choose. When you’re ready, send it to us — we’ll chat or call, talk it through and confirm everything in person. No online payment, no surprises.';
  ALTER TABLE "site_settings" ALTER COLUMN "pricing_disclaimer" SET DEFAULT 'Prices shown are starting prices. Your final price is confirmed on a chat or call.';
  -- Stored copy: swap only the sentences the app wrote; text edited in the admin no longer matches.
  UPDATE "site_settings" SET
    "pricing_disclaimer" = replace("pricing_disclaimer", 'Your final price is confirmed on a call.', 'Your final price is confirmed on a chat or call.'),
    "about_body" = replace("about_body", 'we’ll call, talk it through', 'we’ll chat or call, talk it through');
  UPDATE "site_settings_how_it_works" SET "title" = 'We chat or call' WHERE "title" = 'We call you';
  UPDATE "site_settings_how_it_works" SET "body" = replace("body", 'Our team calls to fine-tune the menu', 'Our team will chat or call to fine-tune the menu');
  UPDATE "site_settings_why_choose_us" SET "body" = replace("body", 'we confirm everything with you on a call.', 'we confirm everything with you on a chat or call.');
  UPDATE "site_settings_faq" SET "answer" = replace(replace("answer", 'we confirm the final price on a call.', 'we confirm the final price on a chat or call.'), 'we call you to finalise', 'we chat or call to finalise');`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" ALTER COLUMN "about_body" SET DEFAULT 'We work with a small circle of trusted kitchens, each chosen for what it does best — sattvik Udupi feasts, coastal seafood, Chettinad spice, Jain cooking. You only ever deal with us: one team that plans your menu, tastes it, prices it honestly and takes responsibility on the day.
  
  Every menu on this site can be customised dish by dish, with a starting price that updates as you choose. When you’re ready, send it to us — we’ll call, talk it through and confirm everything in person. No online payment, no surprises.';
  ALTER TABLE "site_settings" ALTER COLUMN "pricing_disclaimer" SET DEFAULT 'Prices shown are starting prices. Your final price is confirmed on a call.';`)
}
