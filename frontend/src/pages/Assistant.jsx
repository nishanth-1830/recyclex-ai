import { useEffect, useRef, useState } from 'react'
import { Bot, Send, Loader2, Plus, MessageSquare, AlertTriangle, User } from 'lucide-react'
import DashboardLayout from '../components/DashboardLayout'
import { apiRequest } from '../services/api'

const SUGGESTIONS = [
  'Can plastic bottles be recycled?',
  'How should I dispose of batteries?',
  'Can cardboard be recycled when wet?',
  'How can I reduce household waste?',
  'What is electronic waste?',
]

export default function Assistant() {
  const [conversations, setConversations] = useState([])
  const [conversationId, setConversationId] = useState(null)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [loadingChat, setLoadingChat] = useState(false)
  const [error, setError] = useState('')
  const bottomRef = useRef(null)

  async function loadConversations() {
    try {
      const data = await apiRequest('/api/chat/history')
      setConversations(data.conversations)
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    loadConversations()
  }, [])

  // Scroll to the newest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, sending])

  async function openConversation(id) {
    if (sending || id === conversationId) return
    setError('')
    setLoadingChat(true)
    try {
      const data = await apiRequest(`/api/chat/history?conversation_id=${id}`)
      setConversationId(id)
      setMessages(data.messages)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoadingChat(false)
    }
  }

  function newChat() {
    if (sending) return
    setConversationId(null)
    setMessages([])
    setError('')
  }

  async function send(text) {
    const question = text.trim()
    if (!question || sending) return

    setError('')
    setInput('')
    setSending(true)
    // Show the user's message right away
    setMessages((prev) => [...prev, { id: `tmp-${Date.now()}`, role: 'user', content: question }])

    try {
      const data = await apiRequest('/api/chat', {
        method: 'POST',
        body: { message: question, conversation_id: conversationId || undefined },
      })
      setMessages((prev) => [
        ...prev,
        { id: `ai-${Date.now()}`, role: 'assistant', content: data.reply },
      ])
      if (!conversationId) {
        setConversationId(data.conversation_id)
        loadConversations()
      }
    } catch (err) {
      // The answer was not saved, so remove the question we showed
      setMessages((prev) => prev.slice(0, -1))
      setInput(question)
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    send(input)
  }

  return (
    <DashboardLayout>
      <h1 className="text-3xl font-bold text-green-900">AI Recycling Assistant</h1>
      <p className="mt-2 text-gray-600">Ask anything about recycling and waste.</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-4">
        {/* Past conversations */}
        <aside className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-green-100 lg:col-span-1">
          <button
            onClick={newChat}
            disabled={sending}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-60"
          >
            <Plus size={16} /> New chat
          </button>

          <div className="mt-4 max-h-96 space-y-1 overflow-y-auto">
            {conversations.length === 0 && (
              <p className="px-2 py-4 text-center text-xs text-gray-500">
                Your past chats will appear here.
              </p>
            )}
            {conversations.map((c) => (
              <button
                key={c.id}
                onClick={() => openConversation(c.id)}
                className={`flex w-full items-start gap-2 rounded-xl px-3 py-2 text-left text-sm transition ${
                  c.id === conversationId
                    ? 'bg-green-100 text-green-900'
                    : 'text-gray-600 hover:bg-green-50'
                }`}
              >
                <MessageSquare size={16} className="mt-0.5 shrink-0" />
                <span className="line-clamp-2">{c.title}</span>
              </button>
            ))}
          </div>
        </aside>

        {/* Chat window */}
        <section className="flex h-[32rem] flex-col rounded-2xl bg-white shadow-sm ring-1 ring-green-100 lg:col-span-3">
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {loadingChat && (
              <div className="flex h-full items-center justify-center">
                <Loader2 className="animate-spin text-green-600" size={30} />
              </div>
            )}

            {!loadingChat && messages.length === 0 && (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 text-green-700">
                  <Bot size={28} />
                </span>
                <p className="mt-4 font-semibold text-green-900">How can I help you recycle today?</p>
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => send(s)}
                      className="rounded-full border border-green-200 px-3 py-1.5 text-xs text-green-800 transition hover:bg-green-50"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {!loadingChat &&
              messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      m.role === 'user' ? 'bg-green-600 text-white' : 'bg-green-100 text-green-700'
                    }`}
                  >
                    {m.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                  </span>
                  <div
                    className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-green-600 text-white'
                        : 'bg-green-50 text-gray-800'
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              ))}

            {sending && (
              <div className="flex gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100 text-green-700">
                  <Bot size={16} />
                </span>
                <div className="flex items-center gap-2 rounded-2xl bg-green-50 px-4 py-3 text-sm text-gray-600">
                  <Loader2 size={16} className="animate-spin" /> Thinking...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {error && (
            <div className="mx-5 mb-2 flex gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              <AlertTriangle size={18} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex gap-3 border-t border-green-100 p-4">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={1000}
              disabled={sending}
              placeholder="Ask a recycling question..."
              className="flex-1 rounded-xl border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100 disabled:bg-gray-50"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send"
              className="flex items-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send size={16} />
            </button>
          </form>
        </section>
      </div>
    </DashboardLayout>
  )
}