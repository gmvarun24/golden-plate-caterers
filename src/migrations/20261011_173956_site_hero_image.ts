import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Safe on a database that was partly built in dev (schema push) mode: existing parts are skipped.
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" ALTER COLUMN "hero_eyebrow" SET DEFAULT 'Event catering';
  ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "hero_image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;
  CREATE INDEX IF NOT EXISTS "site_settings_hero_hero_image_idx" ON "site_settings" USING btree ("hero_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" DROP CONSTRAINT "site_settings_hero_image_id_media_id_fk";
  
  DROP INDEX "site_settings_hero_hero_image_idx";
  ALTER TABLE "site_settings" ALTER COLUMN "hero_eyebrow" SET DEFAULT 'Event catering · Bengaluru';
  ALTER TABLE "site_settings" DROP COLUMN "hero_image_id";`)
}
