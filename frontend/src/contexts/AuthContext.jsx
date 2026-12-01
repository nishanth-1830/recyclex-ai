import { useEffect, useState } from 'react'
import { supabase } from '../services/supabaseClient'
import { AuthContext } from './authContextObject'     

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Restore the saved session when the app loads
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })

    // Update whenever the user logs in or out
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        setSession(newSession)
      }
    )

    return () => listener.subscription.unsubscribe()
  }, [])

  const value = {
    session,
    user: session?.user ?? null,
    loading,

    signUp: (email, password, fullName) =>
      supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      }),

    signIn: (email, password) =>
      supabase.auth.signInWithPassword({ email, password }),

    signOut: () => supabase.auth.signOut(),

    resetPassword: (email) =>
      supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      }),

    updatePassword: (password) => supabase.auth.updateUser({ password }),

    updateName: (fullName) =>
      supabase.auth.updateUser({ data: { full_name: fullName } }),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}