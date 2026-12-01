import dotenv from 'dotenv'

dotenv.config()

const required = [
  'SUPABASE_URL',
  'SUPABASE_SECRET_KEY',
  'GEMINI_API_KEY',
]

const missing = required.filter((name) => !process.env[name])

if (missing.length > 0) {
  console.error(`Missing environment variables: ${missing.join(', ')}`)
  console.error('Check that backend/.env exists and has all values.')
  process.exit(1)
}

export const env = {
  port: process.env.PORT || 5000,
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  supabaseUrl: process.env.SUPABASE_URL,
  supabaseSecretKey: process.env.SUPABASE_SECRET_KEY,
  geminiApiKey: process.env.GEMINI_API_KEY,
  geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
}