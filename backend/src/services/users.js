import { queryOne } from '../db/pool.js'

export const USER_COLUMNS = 'id, email, name, handle, code, role, avatar'

export function findUserById(id) {
  return queryOne(`select ${USER_COLUMNS} from users where id = $1`, [id])
}

export function findUserForLogin(email) {
  return queryOne(
    `select ${USER_COLUMNS}, password_hash from users where lower(email) = lower($1)`,
    [email],
  )
}