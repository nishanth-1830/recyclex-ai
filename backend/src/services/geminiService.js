import { z } from 'zod'
import { genAI, geminiModel } from '../config/gemini.js'

const CATEGORIES = [
  'Plastic', 'Paper', 'Glass', 'Metal', 'Organic',
  'Electronic waste', 'Textile', 'Other', 'Unknown',
]

const STATUSES = [
  'Recyclable',
  'Non-recyclable',
  'Depends on local recycling facilities',
  'Unknown',
]

// The shape we require from Gemini
const analysisSchema = z.object({
  image_clear: z.boolean(),
  clarity_message: z.string().default(''),
  item_name: z.string().default(''),
  material_type: z.string().default(''),
  category: z.enum(CATEGORIES),
  recyclable_status: z.enum(STATUSES),
  recycling_instructions: z.string().default(''),
  disposal_instructions: z.string().default(''),
  environmental_recommendation: z.string().default(''),
  confidence_level: z.enum(['High', 'Medium', 'Low']),
})

const PROMPT = `You are a careful recycling and waste-management expert.
Analyze the single waste item in the image.

Rules:
- If the image is blurry, too dark, empty, shows no clear waste item, or you are not reasonably sure what the item is, set image_clear to false, explain in clarity_message what kind of photo to upload, and use category "Unknown", recyclable_status "Unknown", confidence_level "Low". Do NOT invent an identification.
- Never assume every item of a recyclable material is accepted everywhere. If acceptance depends on local facilities (many plastics, cartons, mixed materials), use recyclable_status "Depends on local recycling facilities" and say so in the instructions.
- Use "Recyclable" only for items that are widely accepted. Use "Non-recyclable" only when the item is generally not recyclable.
- Add a safety warning in disposal_instructions for batteries, electronics, sharp glass, chemicals or anything hazardous.
- Keep every instruction short, practical and in simple English (2 to 4 sentences).
- confidence_level is High, Medium or Low, based on how sure you are of the identification.

Return ONLY JSON with exactly these fields:
image_clear (boolean), clarity_message, item_name, material_type, category, recyclable_status, recycling_instructions, disposal_instructions, environmental_recommendation, confidence_level.

category must be one of: ${CATEGORIES.join(', ')}.
recyclable_status must be one of: ${STATUSES.join(', ')}.`

function toServiceError(err) {
  const text = String(err?.message || err)
  const error = new Error('The AI service failed. Please try again.')
  error.status = 502
  error.expose = true

  if (/429|quota|rate|RESOURCE_EXHAUSTED/i.test(text)) {
    error.status = 429
    error.message = 'The AI service is busy or the free limit was reached. Please wait a minute and try again.'
  } else if (/404|not found|NOT_FOUND/i.test(text)) {
    error.message = 'The AI model name is not available. Check GEMINI_MODEL in backend/.env.'
  } else if (/API key|permission|401|403|UNAUTHENTICATED/i.test(text)) {
    error.message = 'The AI key is not valid. Check GEMINI_API_KEY in backend/.env.'
  }

  console.error('Gemini error:', text)
  return error
}

export async function analyzeWasteImage(buffer, mimeType) {
  let response
  try {
    response = await genAI.models.generateContent({
      model: geminiModel,
      contents: [
        {
          role: 'user',
          parts: [
            { text: PROMPT },
            { inlineData: { mimeType, data: buffer.toString('base64') } },
          ],
        },
      ],
      config: {
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    })
  } catch (err) {
    throw toServiceError(err)
  }

  let parsed
  try {
    const raw = (response.text || '').replace(/```json|```/g, '').trim()
    parsed = JSON.parse(raw)
  } catch {
    const error = new Error('The AI returned an unreadable answer. Please try again.')
    error.status = 502
    error.expose = true
    throw error
  }

  const result = analysisSchema.safeParse(parsed)
  if (!result.success) {
    console.error('Invalid AI output:', result.error.issues)
    const error = new Error('The AI returned an incomplete answer. Please try again.')
    error.status = 502
    error.expose = true
    throw error
  }

  const data = result.data

  // Safety net: an unclear or unnamed result is never saved as a real scan
  if (!data.image_clear || !data.item_name.trim()) {
    data.image_clear = false
    data.category = 'Unknown'
    data.recyclable_status = 'Unknown'
    data.confidence_level = 'Low'
  }

  return data
}