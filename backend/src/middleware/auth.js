import { supabaseAdmin } from '../config/supabase.js'

export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || ''

    if (!header.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Please log in to continue.' })
    }

    const token = header.slice(7)

    // Ask Supabase to verify the token. A fake or expired token fails here.
    const { data, error } = await supabaseAdmin.auth.getUser(token)

    if (error || !data?.user) {
      return res.status(401).json({ error: 'Your session is not valid. Please log in again.' })
    }

    // Controllers use req.user.id to read only this user's data
    req.user = data.user
    next()
  } catch (err) {
    console.error('Auth check failed:', err.message)
    res.status(500).json({ error: 'Could not verify your login.' })
  }
}