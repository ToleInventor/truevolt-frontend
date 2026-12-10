import { useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import {
  IoPersonOutline,
  IoMailOutline,
  IoLockClosedOutline,
  IoEyeOutline,
  IoEyeOffOutline,
  IoArrowForward,
  IoShieldCheckmarkOutline,
  IoCheckmarkCircleOutline
} from 'react-icons/io5'

import { ApiError, apiRequest } from '../lib/api'
import { startAuthSession } from '../lib/authSession'
import { toastSuccess } from '../lib/toast'
import '../App.css'

export const Route = createFileRoute('/signup')({
  component: SignupPage
})

function SignupPage() {
  const navigate = useNavigate()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [agreeToTerms, setAgreeToTerms] = useState(false)
  const [policyTopic, setPolicyTopic] = useState<'terms' | 'privacy' | null>(null)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    if (!fullName.trim()) {
      setError('Please enter your full name.')
      return
    }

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

    if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      setError('Password must include at least one letter and one number.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (!agreeToTerms) {
      setError('Please accept the Terms and Privacy Policy.')
      return
    }

    setIsSubmitting(true)
    try {
      const result = await apiRequest<{
        user: { id: string; email: string; name: string }
        accessToken: string
      }>('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ email, password, name: fullName }),
      })
      startAuthSession(result.user, result.accessToken)
      toastSuccess('Account created', 'Your PrimeCart account is ready.')
      await navigate({ to: '/' })
    } catch (requestError) {
      const fieldErrors =
        requestError instanceof ApiError
          ? Object.values(requestError.fields ?? {})
          : []
      setError(
        fieldErrors.length
          ? fieldErrors.join(' ')
          : requestError instanceof Error
            ? requestError.message
            : 'We could not create your account. Please try again.',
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

          <h1>Create your account</h1>
          <p>
            Join PrimeCart to save your wishlist, track orders and check
            out faster.
          </p>
        </div>

        <form
          className="authForm"
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="authField">
            <label htmlFor="fullName">
              Full name
            </label>

            <div className="authInput">
              <IoPersonOutline />

              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="Enter your full name"
                autoComplete="name"
                required
              />
            </div>
          </div>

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
                placeholder="At least 8 characters"
                autoComplete="new-password"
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

          <div className="authField">
            <label htmlFor="confirmPassword">
              Confirm password
            </label>

            <div className="authInput">
              <IoLockClosedOutline />

              <input
                id="confirmPassword"
                type={
                  showConfirmPassword ? 'text' : 'password'
                }
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(event.target.value)
                }
                placeholder="Re-enter your password"
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                className="authPasswordToggle"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                aria-label={
                  showConfirmPassword
                    ? 'Hide password'
                    : 'Show password'
                }
              >
                {showConfirmPassword ? (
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

          <label className="authCheckbox">
            <input
              type="checkbox"
              checked={agreeToTerms}
              onChange={(event) =>
                setAgreeToTerms(event.target.checked)
              }
            />

            <span>
              I agree to the{' '}
              <button type="button" className="authLink authTextButton" onClick={() => setPolicyTopic('terms')}>
                Terms
              </button>{' '}
              and{' '}
              <button type="button" className="authLink authTextButton" onClick={() => setPolicyTopic('privacy')}>
                Privacy Policy
              </button>
            </span>
          </label>

          {policyTopic && (
            <p className="authPolicyNotice" role="status">
              {policyTopic === 'terms'
                ? 'PrimeCart accounts support saved products and order history. Payment processing, returns, and fulfillment are not currently available.'
                : 'PrimeCart stores your name, email, and a securely hashed password on its server. Your sign-in token is stored in this browser. Card details are not saved or sent for payment.'}
            </p>
          )}

          <button
            className="authSubmitButton"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Creating account…' : 'Create account'}
            <IoArrowForward />
          </button>
        </form>

        <p className="authSwitch">
          Already have an account?{' '}
          <Link to="/login" className="authLink">
            Sign in
          </Link>
        </p>

        <div className="authBenefits">
          <div>
            <IoCheckmarkCircleOutline />
            <span>Save items to your wishlist</span>
          </div>

          <div>
            <IoCheckmarkCircleOutline />
            <span>Track orders easily</span>
          </div>

          <div>
            <IoCheckmarkCircleOutline />
            <span>Access member-only deals</span>
          </div>
        </div>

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
