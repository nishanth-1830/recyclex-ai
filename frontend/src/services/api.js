import { supabase } from './supabaseClient'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

// Sends a request to our backend with the user's login token attached.
// Pass either a JSON body or a FormData (for image uploads).
export async function apiRequest(path, { method = 'GET', body } = {}) {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token

  if (!token) {
    throw new Error('You are not logged in. Please log in again.')
  }

  const headers = { Authorization: `Bearer ${token}` }
  const isFormData = body instanceof FormData

  if (body && !isFormData) {
    headers['Content-Type'] = 'application/json'
  }

  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
    })
  } catch {
    throw new Error('Cannot reach the server. Please check that the backend is running.')
  }

  const result = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(result.error || 'Something went wrong. Please try again.')
  }

  return result
}