import appConfig from '../config/app.config.js'
import serverConfig from '../config/server.config.js'
import { forbidden, unauthorized } from '../errors.js'
import { findSessionUser } from '../services/sessions.js'

const { cookieName, maxAgeDays } = appConfig.session

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: serverConfig.isProduction,
  path: '/',
}

export function setSessionCookie(res, token) {
  res.cookie(cookieName, token, { ...cookieOptions, maxAge: maxAgeDays * 24 * 60 * 60 * 1000 })
}

export function clearSessionCookie(res) {
  res.clearCookie(cookieName, cookieOptions)
}

export async function loadSession(req, res, next) {
  const token = req.cookies[cookieName]
  req.sessionToken = token ?? null
  req.user = token ? await findSessionUser(token) : null
  if (token && !req.user) clearSessionCookie(res)
  next()
}

export function requireAuth(req, res, next) {
  if (!req.user) throw unauthorized()
  next()
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) throw unauthorized()
    if (!roles.includes(req.user.role)) throw forbidden()
    next()
  }
}