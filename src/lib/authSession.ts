import { backendUrl } from './backendUrl'

export type AccountUser = {
  id?: string
  email: string
  name: string
}

const SESSION_KEY = 'truevolt_auth_user'
const AUTH_EVENT = 'truevolt:auth-state-changed'

export function getStoredAccountUser(): AccountUser | null {
  if (typeof window === 'undefined') return null
  const savedUser = window.localStorage.getItem(SESSION_KEY)
    ?? window.sessionStorage.getItem(SESSION_KEY)

  if (!savedUser) return null

  try {
    return JSON.parse(savedUser) as AccountUser
  } catch {
    clearStoredAccountUser()
    return null
  }
}

export function hasStoredAccountUser(): boolean {
  return getStoredAccountUser() !== null
}

export function startAuthSession(
  user: AccountUser,
  remember = false,
) {
  const storage = remember ? window.localStorage : window.sessionStorage
  const otherStorage = remember ? window.sessionStorage : window.localStorage
  otherStorage.removeItem(SESSION_KEY)
  storage.setItem(SESSION_KEY, JSON.stringify(user))
  window.dispatchEvent(new Event(AUTH_EVENT))
}

export function syncAuthUser(user: AccountUser) {
  const storage = window.localStorage.getItem(SESSION_KEY) !== null
    ? window.localStorage
    : window.sessionStorage
  storage.setItem(SESSION_KEY, JSON.stringify(user))
  window.dispatchEvent(new Event(AUTH_EVENT))
}

export function clearStoredAccountUser() {
  window.localStorage.removeItem(SESSION_KEY)
  window.sessionStorage.removeItem(SESSION_KEY)
  window.localStorage.removeItem('truevolt_mock_user')
  window.sessionStorage.removeItem('truevolt_mock_user')
  window.dispatchEvent(new Event(AUTH_EVENT))
}

export function endAuthSession() {
  clearStoredAccountUser()
  void fetch(backendUrl('/api/auth/logout'), {
    method: 'POST',
    credentials: 'include',
    keepalive: true,
  })
}

export function subscribeToAuthSession(callback: () => void) {
  window.addEventListener(AUTH_EVENT, callback)
  return () => window.removeEventListener(AUTH_EVENT, callback)
}
