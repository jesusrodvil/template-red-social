import { Router } from 'express'
import { queryOne } from '../db/pool.js'

const router = Router()

router.get('/', async (req, res) => {
  await queryOne('select 1')
  res.json({ status: 'ok' })
})

export default router