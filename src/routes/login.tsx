import { useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import {
  IoMailOutline,
  IoLockClosedOutline,
  IoEyeOutline,
  IoEyeOffOutline,
  IoArrowForward,
  IoShieldCheckmarkOutline
} from 'react-icons/io5'

import { apiRequest } from '../lib/api'
import { startAuthSession } from '../lib/authSession'
import { toastSuccess } from '../lib/toast'
import '../App.css'

export const Route = createFileRoute('/login')({
  component: LoginPage
})

function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    if (!email.trim()) {
      setError('Please enter your email address.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.')
      return
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }

    setIsSubmitting(true)
    try {
      const result = await apiRequest<{
        user: { id: string; email: string; name: string }
      }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password, remember: rememberMe }),
      })
      startAuthSession(result.user, rememberMe)
      toastSuccess('Welcome back', 'You are signed in to your PrimeCart account.')
      await navigate({ to: '/' })
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'We could not sign you in. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="authPage">
      <section className="authCard">
        <div className="authCardHeader">
          <Link to="/" className="authLogo">
            Prime<span>Cart.</span>
          </Link>

          <h1>Welcome back</h1>
          <p>Sign in to your PrimeCart account to continue shopping.</p>
        </div>

        <form
          className="authForm"
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="authField">
            <label htmlFor="email">
              Email address
            </label>

            <div className="authInput">
              <IoMailOutline />

              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="authField">
            <label htmlFor="password">
              Password
            </label>

            <div className="authInput">
              <IoLockClosedOutline />

              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="authPasswordToggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={
                  showPassword ? 'Hide password' : 'Show password'
                }
              >
                {showPassword ? (
                  <IoEyeOffOutline />
                ) : (
                  <IoEyeOutline />
                )}
              </button>
            </div>
          </div>

          {error && (
            <p className="authError" role="alert">
              {error}
            </p>
          )}

          <div className="authFormOptions">
            <label className="authCheckbox">
              <input
                type="checkbox"
                name="remember"
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
              />
              <span>Remember me</span>
            </label>

            <button type="button" className="authLink authTextButton" onClick={() => setError('Password recovery is not available yet. Contact the store administrator for account access help.')}>
              Forgot password?
            </button>
          </div>

          <button
            className="authSubmitButton"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Signing in…' : 'Sign in'}
            <IoArrowForward />
          </button>
        </form>

        <p className="authSwitch">
          New to PrimeCart?{' '}
          <Link to="/signup" className="authLink">
            Create an account
          </Link>
        </p>

        <div className="authSecurity">
          <IoShieldCheckmarkOutline />
          <span>
            Passwords are securely hashed on the PrimeCart server.
          </span>
        </div>
      </section>
    </main>
  )
}
