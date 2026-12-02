import { GoogleGenAI } from '@google/genai'
import { env } from './env.js'

// One shared Gemini client. The API key stays on the server only.
export const genAI = new GoogleGenAI({ apiKey: env.geminiApiKey })
export const geminiModel = env.geminiModel