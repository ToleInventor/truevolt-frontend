import { useEffect, useState } from 'react'
import { Link, Outlet, createRootRoute, useRouterState } from '@tanstack/react-router'
import { IoChatbubbleEllipsesOutline, IoClose } from 'react-icons/io5'
import { Toaster } from 'sileo'
import { ApiError, apiRequest } from '../lib/api'
import {
  clearStoredAccountUser,
  getStoredAccountUser,
  syncAuthUser,
} from '../lib/authSession'

import '../styles.css'
import 'sileo/styles.css'

export const Route = createRootRoute({
  component: RootComponent,
})

function SupportLinks() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <button
        className="botLauncher"
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-label={isOpen ? 'Close support links' : 'Open support links'}
        aria-expanded={isOpen}
      >
        {isOpen ? <IoClose /> : <IoChatbubbleEllipsesOutline />}
      </button>

      {isOpen && (
        <section className="botPanel" aria-label="PrimeCart help">
          <header className="botHeader">
            <strong>PrimeCart help</strong>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close help"
            >
              <IoClose />
            </button>
          </header>
          <div className="botMessages">
            <p className="botMessage bot">
              Automated support is not available. You can review your account orders or read the help information.
            </p>
            <Link
              to="/orders"
              search={{ order: '' }}
              className="botMessage user"
            >
              View my orders
            </Link>
            <Link to="/help" className="botMessage user">Open help center</Link>
          </div>
        </section>
      )}
    </>
  )
}

function RootComponent() {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })
  const [healthState, setHealthState] = useState<{
    pathname: string
    available: boolean
  } | null>(null)
  const [healthCheckAttempt, setHealthCheckAttempt] = useState(0)

  useEffect(() => {
    let active = true
    const userAtCheckStart = getStoredAccountUser()
    if (!userAtCheckStart) return

    void apiRequest<{ user: { id: string; email: string; name: string } }>(
      '/auth/me',
    )
      .then(({ user }) => {
        const currentUser = getStoredAccountUser()
        if (
          active &&
          currentUser?.id === userAtCheckStart.id &&
          currentUser.email === userAtCheckStart.email
        ) {
          syncAuthUser(user)
        }
      })
      .catch((error: unknown) => {
        if (!active || !(error instanceof ApiError) || error.status !== 401) return
        const currentUser = getStoredAccountUser()
        if (
          currentUser?.id === userAtCheckStart.id &&
          currentUser.email === userAtCheckStart.email
        ) {
          clearStoredAccountUser()
        }
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    void apiRequest<{ status?: string }>('/health', {
      signal: controller.signal,
    })
      .then((result) => {
        if (result.status !== 'ok') throw new Error('Backend health check failed.')
        setHealthState({ pathname, available: true })
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setHealthState({ pathname, available: false })
        }
      })

    return () => controller.abort()
  }, [healthCheckAttempt, pathname])

  const hideSupport = ['/login', '/register', '/signup'].some((route) =>
    pathname.startsWith(route),
  )
  const isCheckingHealth = healthState?.pathname !== pathname
  const backendAvailable = healthState?.pathname === pathname && healthState.available

  return (
    <>
      <Toaster
        position="top-center"
        theme="light"
        offset={{ top: 16 }}
        options={{ fill: '#101316', roundness: 24 }}
      />
      {isCheckingHealth ? (
        <main className="backendStatusPage" role="status" aria-live="polite">
          <p>Checking store availability…</p>
        </main>
      ) : backendAvailable ? (
        <Outlet />
      ) : (
        <main className="backendStatusPage" role="alert">
          <div className="backendStatusContent">
            <span className="backendStatusCode">503</span>
            <h1>Store temporarily unavailable</h1>
            <p>
              We could not connect to the store service. Please try again in a
              moment.
            </p>
            <button
              type="button"
              onClick={() => {
                setHealthState(null)
                setHealthCheckAttempt((attempt) => attempt + 1)
              }}
            >
              Try again
            </button>
          </div>
        </main>
      )}
      {backendAvailable && !hideSupport && <SupportLinks />}
    </>
  )
}
