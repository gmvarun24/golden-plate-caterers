import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

import { importRealMenus } from '../content/import-menus'
import { removeSampleContent } from '../content/remove-sample-content'

/**
 * Content migration: adds the real menus (dishes, cuisines and four published menus), then
 * removes the old sample menus, dishes, partner kitchens and reviews. It only adds what is
 * missing and only removes the exact sample records, so content made in the admin is kept.
 */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  await importRealMenus(payload, req)
  await removeSampleContent(payload, req)
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Content is left in place: removing it could delete menus the team has since edited,
  // and the sample content is not worth restoring.
}
