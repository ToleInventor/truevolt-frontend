import { useEffect } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { supabase } from '../../lib/supabase'

export const Route = createFileRoute('/auth/callback')({
  component: AuthCallback
})

function AuthCallback() {
  const navigate = useNavigate()

  useEffect(() => {
    const finishSignIn = async () => {
      const { data, error } = await supabase.auth.getUser()

      if (error || !data.user) {
        navigate({ to: '/login' })
        return
      }

      navigate({ to: '/' })
    }

    finishSignIn()
  }, [navigate])

  return (
    <main className="authPage">
      <section className="authCard">
        <h1>Completing sign in...</h1>
        <p>Please wait while we verify your Google account.</p>
      </section>
    </main>
  )
}