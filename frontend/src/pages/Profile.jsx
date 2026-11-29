import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import DashboardLayout from '../components/DashboardLayout'
import { useAuth } from '../hooks/useAuth'

export default function Profile() {
  const { user, updateName } = useAuth()
  const [fullName, setFullName] = useState(user?.user_metadata?.full_name || '')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSave(e) {
    e.preventDefault()
    setMessage('')
    setError('')
    setSaving(true)

    const { error } = await updateName(fullName.trim())

    setSaving(false)
    if (error) {
      setError(error.message)
    } else {
      setMessage('Profile updated.')
    }
  }

  const joined = new Date(user.created_at).toLocaleDateString()

  return (
    <DashboardLayout>
      <h1 className="text-3xl font-bold text-green-900">Your profile</h1>

      <form
        onSubmit={handleSave}
        className="mt-8 max-w-lg space-y-4 rounded-2xl bg-white p-8 shadow-sm ring-1 ring-green-100"
      >
        <div>
          <label className="text-sm font-medium text-gray-700">Full name</label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="mt-1 w-full rounded-xl border border-gray-300 px-4 py-2.5 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
          />
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700">Email</label>
          <input
            type="email"
            disabled
            value={user.email}
            className="mt-1 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-gray-500"
          />
        </div>

        <p className="text-sm text-gray-500">Member since {joined}</p>

        {message && <p className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800">{message}</p>}
        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 rounded-xl bg-green-600 px-6 py-3 font-semibold text-white transition hover:bg-green-700 disabled:opacity-60"
        >
          {saving && <Loader2 size={18} className="animate-spin" />}
          {saving ? 'Saving...' : 'Save changes'}
        </button>
      </form>
    </DashboardLayout>
  )
}