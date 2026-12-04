import { z } from 'zod'
import { supabaseAdmin } from '../config/supabase.js'
import { answerRecyclingQuestion } from '../services/chatService.js'

const HISTORY_LIMIT = 10 // how many earlier messages the AI sees

const chatSchema = z.object({
  message: z.string().trim().min(1, 'Please type a question.').max(1000, 'Please keep your question under 1000 characters.'),
  conversation_id: z.uuid().optional(),
})

function httpError(status, message) {
  const error = new Error(message)
  error.status = status
  error.expose = true
  return error
}

export async function sendMessage(req, res, next) {
  try {
    const parsed = chatSchema.safeParse(req.body)
    if (!parsed.success) {
      throw httpError(400, parsed.error.issues[0].message)
    }
    const { message, conversation_id } = parsed.data

    let conversationId = conversation_id
    let history = []
    let isNew = false

    if (conversationId) {
      // The chat must belong to the logged-in user
      const { data: convo, error } = await supabaseAdmin
        .from('chat_conversations')
        .select('id')
        .eq('id', conversationId)
        .eq('user_id', req.user.id)
        .maybeSingle()

      if (error) throw httpError(500, 'Could not load this conversation.')
      if (!convo) throw httpError(404, 'Conversation not found.')

      const { data: previous, error: historyError } = await supabaseAdmin
        .from('chat_messages')
        .select('role, content')
        .eq('conversation_id', conversationId)
        .eq('user_id', req.user.id)
        .order('created_at', { ascending: false })
        .limit(HISTORY_LIMIT)

      if (historyError) throw httpError(500, 'Could not load the earlier messages.')
      history = (previous || []).reverse()
    }

    // 1. Ask the AI first. If this fails, nothing is saved.
    const reply = await answerRecyclingQuestion(history, message)

    // 2. Create the conversation if this is the first message
    if (!conversationId) {
      const title = message.length > 50 ? `${message.slice(0, 50)}...` : message
      const { data: created, error } = await supabaseAdmin
        .from('chat_conversations')
        .insert({ user_id: req.user.id, title })
        .select('id')
        .single()

      if (error) {
        console.error('Conversation insert failed:', error.message)
        throw httpError(500, 'The conversation could not be saved. Please try again.')
      }
      conversationId = created.id
      isNew = true
    }

    // 3. Save both messages. Explicit times keep them in the right order.
    const now = Date.now()
    const { error: messageError } = await supabaseAdmin.from('chat_messages').insert([
      {
        conversation_id: conversationId,
        user_id: req.user.id,
        role: 'user',
        content: message,
        created_at: new Date(now).toISOString(),
      },
      {
        conversation_id: conversationId,
        user_id: req.user.id,
        role: 'assistant',
        content: reply,
        created_at: new Date(now + 1).toISOString(),
      },
    ])

    if (messageError) {
      console.error('Message insert failed:', messageError.message)
      if (isNew) {
        await supabaseAdmin
          .from('chat_conversations')
          .delete()
          .eq('id', conversationId)
          .eq('user_id', req.user.id)
      }
      throw httpError(500, 'The messages could not be saved. Please try again.')
    }

    res.status(201).json({ conversation_id: conversationId, reply })
  } catch (err) {
    next(err)
  }
}

// GET /api/chat/history                         -> list of your conversations
// GET /api/chat/history?conversation_id=<id>    -> messages of one conversation
export async function getHistory(req, res, next) {
  try {
    const conversationId = req.query.conversation_id

    if (conversationId) {
      if (!z.uuid().safeParse(conversationId).success) {
        throw httpError(400, 'Invalid conversation id.')
      }

      const { data: convo, error } = await supabaseAdmin
        .from('chat_conversations')
        .select('id, title, created_at')
        .eq('id', conversationId)
        .eq('user_id', req.user.id)
        .maybeSingle()

      if (error) throw httpError(500, 'Could not load this conversation.')
      if (!convo) throw httpError(404, 'Conversation not found.')

      const { data: messages, error: messagesError } = await supabaseAdmin
        .from('chat_messages')
        .select('id, role, content, created_at')
        .eq('conversation_id', conversationId)
        .eq('user_id', req.user.id)
        .order('created_at', { ascending: true })

      if (messagesError) throw httpError(500, 'Could not load the messages.')
      return res.json({ conversation: convo, messages })
    }

    const { data: conversations, error } = await supabaseAdmin
      .from('chat_conversations')
      .select('id, title, created_at')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false })
      .limit(50)

    if (error) throw httpError(500, 'Could not load your conversations.')
    res.json({ conversations })
  } catch (err) {
    next(err)
  }
}