import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import { uploadImage } from '../middleware/upload.js'
import { aiLimiter } from '../middleware/rateLimit.js'
import {
  createScan,
  listScans,
  getScan,
  deleteScan,
  getStats,
} from '../controllers/scanController.js'

const router = Router()

router.use(requireAuth)

router.post('/scan', aiLimiter, uploadImage, createScan)
router.get('/scans/stats', getStats)
router.get('/scans', listScans)
router.get('/scans/:id', getScan)
router.delete('/scans/:id', deleteScan)

export default router