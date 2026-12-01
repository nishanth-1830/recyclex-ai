import multer from 'multer'

const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

// Keep the file in memory (we send it to Gemini and Supabase Storage next)
export const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
    files: 1,
  },
  fileFilter: (req, file, cb) => {
    if (!allowedTypes.includes(file.mimetype)) {
      const error = new Error('Only JPG, PNG or WEBP images are allowed.')
      error.status = 400
      error.expose = true
      return cb(error)
    }
    cb(null, true)
  },
}).single('image')