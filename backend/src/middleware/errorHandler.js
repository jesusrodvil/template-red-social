import { ApiError } from '../errors.js'

const UNIQUE_VIOLATION = '23505'

export function notFoundHandler(req, res) {
  res.status(404).json({ error: 'Ruta no encontrada.' })
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)

  if (error instanceof ApiError) {
    return res.status(error.status).json({ error: error.message })
  }

  if (error.code === UNIQUE_VIOLATION) {
    return res.status(409).json({ error: 'Ese dato ya está en uso.' })
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'La petición no es JSON válido.' })
  }

  console.error(error)
  res.status(500).json({ error: 'Ha ocurrido un error inesperado.' })
}