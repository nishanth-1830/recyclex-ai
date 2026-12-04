import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import { aiLimiter } from '../middleware/rateLimit.js'
import { sendMessage, getHistory } from '../controllers/chatController.js'

const router = Router()

router.use(requireAuth)

router.post('/chat', aiLimiter, sendMessage)
router.get('/chat/history', getHistory)

export default router