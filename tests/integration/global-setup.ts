import pg from 'pg'

import { TEST_DATABASE_URL } from './env'

/** Drops and recreates the test database so every run starts clean. */
export default async function setup() {
  const url = new URL(TEST_DATABASE_URL)
  const dbName = url.pathname.slice(1)
  if (!/test/.test(dbName))
    throw new Error(`Refusing to reset "${dbName}" — test database names must contain "test".`)
  // Never drop/create databases on a remote server (e.g. when .env points at production) unless
  // TEST_DATABASE_URL names that server explicitly.
  if (!process.env.TEST_DATABASE_URL && !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname))
    throw new Error(
      `Refusing to run integration tests on "${url.hostname}" (from DATABASE_URL). ` +
        'Point DATABASE_URL at a local database, or set TEST_DATABASE_URL explicitly.',
    )
  const admin = new URL(TEST_DATABASE_URL)
  admin.pathname = '/postgres'
  const client = new pg.Client({ connectionString: admin.toString() })
  await client.connect()
  await client.query(`DROP DATABASE IF EXISTS "${dbName}" WITH (FORCE)`)
  await client.query(`CREATE DATABASE "${dbName}"`)
  await client.end()
}
