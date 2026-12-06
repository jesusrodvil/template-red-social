import { readFile } from 'node:fs/promises'
import pg from 'pg'
import databaseConfig from '../config/database.config.js'
import { seed } from './seed.js'

const withSeed = !process.argv.includes('--no-seed')
const schema = await readFile(new URL('./schema.sql', import.meta.url), 'utf8')
const client = new pg.Client(databaseConfig)

await client.connect()
try {
  await client.query('begin')
  await client.query('drop schema public cascade')
  await client.query('create schema public')
  await client.query(schema)
  if (withSeed) await seed(client)
  await client.query('commit')
  console.log(withSeed ? 'Base de datos creada con datos de prueba.' : 'Base de datos creada vacía.')
} catch (error) {
  await client.query('rollback')
  console.error('No se pudo crear la base de datos:', error.message)
  process.exitCode = 1
} finally {
  await client.end()
}