import { genAI, geminiModel } from '../config/gemini.js'

const FALLBACK_MODELS = ['gemini-2.5-flash', 'gemini-3.5-flash', 'gemini-2.5-flash-lite']
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const SYSTEM_PROMPT = `You are RecycleX Assistant, a friendly recycling and waste-management expert.

Rules:
- Answer only questions about recycling, waste, disposal, reuse, composting, e-waste and reducing household waste. If asked about something else, politely say you can only help with recycling and waste topics.
- Use simple English and short paragraphs. Give practical steps.
- Recycling rules differ between cities and countries. Never claim an item is accepted everywhere. When it depends on local facilities, say so and suggest checking with the local waste authority.
- Always add a clear safety warning when relevant: batteries (fire risk), electronics (toxic parts), sharp glass, chemicals, medicines, gas cylinders.
- Suggest environmentally responsible options: reduce and reuse first, then recycle.
- If you are not sure, say so honestly instead of guessing.
- Keep answers under 200 words unless the user asks for more detail.`

function toServiceError(err) {
  const text = String(err?.message || err)
  const error = new Error('The assistant could not answer. Please try again.')
  error.status = 502
  error.expose = true

  if (/503|UNAVAILABLE|overloaded|high demand/i.test(text)) {
    error.status = 503
    error.message = 'The assistant is very busy right now. Please try again in a minute.'
  } else if (/429|quota|RESOURCE_EXHAUSTED/i.test(text)) {
    error.status = 429
    error.message = 'The free AI limit was reached. Please wait a minute and try again.'
  } else if (/API key|PERMISSION_DENIED|UNAUTHENTICATED/i.test(text)) {
    error.message = 'The AI key is not valid. Check GEMINI_API_KEY in backend/.env.'
  } else if (/"code":\s*404|NOT_FOUND/i.test(text)) {
    error.message = 'The AI model name is not available. Check GEMINI_MODEL in backend/.env.'
  }

  console.error('Chat Gemini error:', text)
  return error
}

// history: [{ role: 'user' | 'assistant', content: '...' }]
export async function answerRecyclingQuestion(history, question) {
  const contents = [
    ...history.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    })),
    { role: 'user', parts: [{ text: question }] },
  ]

  const models = [geminiModel, ...FALLBACK_MODELS.filter((m) => m !== geminiModel)]
  let lastError

  for (const model of models) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const response = await genAI.models.generateContent({
          model,
          contents,
          config: { systemInstruction: SYSTEM_PROMPT, temperature: 0.4 },
        })
        const text = (response.text || '').trim()
        if (!text) throw new Error('Empty answer from the AI.')
        return text
      } catch (err) {
        lastError = err
        const busy = /503|UNAVAILABLE|overloaded|high demand/i.test(String(err?.message || err))
        if (!busy) throw toServiceError(err)
        console.warn(`Chat model ${model} busy (attempt ${attempt}).`)
        if (attempt < 2) await sleep(1500)
      }
    }
  }
  throw toServiceError(lastError)
}