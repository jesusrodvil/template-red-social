import bcrypt from 'bcryptjs'
import { Router } from 'express'
import { unauthorized } from '../errors.js'
import { clearSessionCookie, setSessionCookie } from '../middleware/auth.js'
import { createSession, deleteSession } from '../services/sessions.js'
import { findUserForLogin } from '../services/users.js'
import { validate } from '../validation.js'

const router = Router()

const DUMMY_HASH = bcrypt.hashSync('contraseña-que-no-existe', 10)

const loginSchema = {
  email: { label: 'Correo', required: true },
  password: { label: 'Contraseña', required: true, trim: false },
}

router.get('/me', (req, res) => {
  res.json(req.user)
})

router.post('/login', async (req, res) => {
  const { email, password } = validate(req.body, loginSchema)
  const found = await findUserForLogin(email)
  const passwordOk = await bcrypt.compare(password, found?.password_hash ?? DUMMY_HASH)

  if (!found || !passwordOk) {
    throw unauthorized('El correo o la contraseña no son correctos.')
  }

  const { password_hash: _passwordHash, ...user } = found
  setSessionCookie(res, await createSession(user.id))
  res.json(user)
})

router.post('/logout', async (req, res) => {
  if (req.sessionToken) await deleteSession(req.sessionToken)
  clearSessionCookie(res)
  res.status(204).end()
})

router.post('/forgot-password', (req, res) => {
  validate(req.body, { email: { label: 'Correo', required: true } })
  res.json({
    message: 'Si el correo está registrado, te llegará un enlace para crear una contraseña nueva.',
  })
})

export default router