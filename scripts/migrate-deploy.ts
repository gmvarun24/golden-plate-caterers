/**
 * Runs database migrations during a deploy, without ever stopping at a prompt.
 *
 *   npm run migrate:deploy        (Vercel build command: npm run migrate:deploy && npm run build)
 *
 * - Production always migrates.
 * - Preview builds migrate only with MIGRATE_PREVIEWS=true, set in Vercel for the Preview environment
 *   once Neon's integration gives every preview its own database branch. Without it they skip, so a
 *   preview that still shares production's DATABASE_URL can never change the production schema.
 * - Development builds never migrate.
 * - If the database was ever changed by `next dev` (Payload's dev-mode schema push), Payload marks it
 *   with a `batch = -1` row and `payload migrate` asks an interactive yes/no question that a build
 *   can't answer. We stop with instructions instead of hanging.
 */
import { spawnSync } from 'node:child_process'

import pg from 'pg'

const env = process.env.VERCEL_ENV
const previewOptIn = env === 'preview' && process.env.MIGRATE_PREVIEWS === 'true'
if (env && env !== 'production' && !previewOptIn) {
  console.log(
    `migrate:deploy — skipped on Vercel "${env}" builds. Previews migrate only with MIGRATE_PREVIEWS=true ` +
      '(set it once each preview has its own Neon database branch).',
  )
  process.exit(0)
}
if (previewOptIn) console.log('migrate:deploy — migrating this preview\'s own database branch.')

const url = process.env.DATABASE_URL
if (!url) {
  console.error('migrate:deploy — DATABASE_URL is not set.')
  process.exit(1)
}

const client = new pg.Client({ connectionString: url })
await client.connect()
const { rows } = await client.query<{ exists: boolean }>(
  "SELECT to_regclass('public.payload_migrations') IS NOT NULL AS exists",
)
const devMarkers = rows[0]?.exists
  ? (await client.query<{ count: string }>('SELECT count(*) FROM payload_migrations WHERE batch = -1')).rows[0]
  : undefined
await client.end()

if (Number(devMarkers?.count ?? 0) > 0) {
  console.error(`
migrate:deploy — this database has Payload's dev-mode marker, so \`payload migrate\` would stop at a
yes/no prompt. It appears when \`next dev\` runs against this database (for example a local .env that
points at production).

One-time fix: stop any dev server using this database, then run in the database's SQL editor:

    DELETE FROM payload_migrations WHERE batch = -1;

and redeploy. The migrations are written to be safe on a database built that way.
`)
  process.exit(1)
}

// stdin is closed so a prompt can never hang the build: it fails instead.
const result = spawnSync('npx', ['payload', 'migrate'], {
  stdio: ['ignore', 'inherit', 'inherit'],
  env: { ...process.env, NODE_OPTIONS: '--no-deprecation' },
})
process.exit(result.status ?? 1)
