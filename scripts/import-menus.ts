/**
 * Adds the real menus to the CMS (create-only; safe to re-run).
 *
 *   npm run import:menus
 *
 * Production gets the same import automatically through `npm run migrate`.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { importRealMenus } from '../src/content/import-menus'

const payload = await getPayload({ config })
await importRealMenus(payload)
process.exit(0)
