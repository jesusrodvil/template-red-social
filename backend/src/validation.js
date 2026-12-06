import { badRequest } from './errors.js'

export function validate(body, schema) {
  const values = {}

  for (const [name, rules] of Object.entries(schema)) {
    const label = rules.label ?? name
    const raw = body?.[name]
    const value = typeof raw === 'string' && rules.trim !== false ? raw.trim() : raw

    if (value === undefined || value === null || value === '') {
      if (rules.required) throw badRequest(`El campo «${label}» es obligatorio.`)
      values[name] = null
      continue
    }
    if (typeof value !== 'string') {
      throw badRequest(`El campo «${label}» no es válido.`)
    }
    if (rules.minLength && value.length < rules.minLength) {
      throw badRequest(`«${label}» debe tener al menos ${rules.minLength} caracteres.`)
    }
    if (rules.maxLength && value.length > rules.maxLength) {
      throw badRequest(`«${label}» no puede superar ${rules.maxLength} caracteres.`)
    }
    if (rules.pattern && !rules.pattern.test(value)) {
      throw badRequest(rules.patternMessage ?? `El campo «${label}» no es válido.`)
    }
    values[name] = value
  }

  return values
}