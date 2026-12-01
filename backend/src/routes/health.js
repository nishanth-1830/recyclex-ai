import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

// Public: anyone can check that the server is running
router.get('/health', (req, res) => {
  res.json({ status: 'ok', app: 'RecycleX API' })
})

// Protected: only works with a valid login token
router.get('/me', requireAuth, (req, res) => {
  res.json({
    id: req.user.id,
    email: req.user.email,
  })
})

export default router