import { createHash, randomBytes } from 'node:crypto'
import appConfig from '../config/app.config.js'
import { query, queryOne } from '../db/pool.js'
import { USER_COLUMNS } from './users.js'

const DAY_MS = 24 * 60 * 60 * 1000

const hashToken = (token) => createHash('sha256').update(token).digest('hex')

export async function createSession(userId) {
  const token = randomBytes(32).toString('base64url')
  const expiresAt = new Date(Date.now() + appConfig.session.maxAgeDays * DAY_MS)

  await query('delete from sessions where expires_at < now()')
  await query('insert into sessions (token_hash, user_id, expires_at) values ($1, $2, $3)', [
    hashToken(token),
    userId,
    expiresAt,
  ])

  return token
}

export function findSessionUser(token) {
  const columns = USER_COLUMNS.split(', ').map((column) => `u.${column}`).join(', ')
  return queryOne(
    `select ${columns}
       from sessions s
       join users u on u.id = s.user_id
      where s.token_hash = $1 and s.expires_at > now()`,
    [hashToken(token)],
  )
}

export async function deleteSession(token) {
  await query('delete from sessions where token_hash = $1', [hashToken(token)])
}

export async function deleteOtherSessions(userId, keepToken) {
  await query('delete from sessions where user_id = $1 and token_hash <> $2', [
    userId,
    hashToken(keepToken),
  ])
}