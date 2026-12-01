import multer from 'multer'

// Runs when a route has no match (wrong URL)
export function notFound(req, res) {
  res.status(404).json({ error: 'This API route does not exist.' })
}

// Catches every error and sends a clean message to the frontend
export function errorHandler(err, req, res, next) {
  // Upload errors from multer (file too large, wrong type, too many files)
  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'The image is too large. Please upload an image smaller than 5 MB.'
        : 'The upload failed. Please try again with one image.'
    return res.status(400).json({ error: message })
  }

  // Our own errors can set a status code and a safe message
  if (err.status && err.expose) {
    return res.status(err.status).json({ error: err.message })
  }

  // Anything else is unexpected: log the details, show a safe message
  console.error('Unexpected error:', err)
  res.status(500).json({ error: 'Something went wrong on our side. Please try again.' })
}