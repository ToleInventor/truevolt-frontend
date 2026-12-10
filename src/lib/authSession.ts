export type AccountUser = {
  id?: string
  email: string
  name: string
}

const SESSION_KEY = 'truevolt_auth_user'
const TOKEN_KEY = 'truevolt_access_token'
const AUTH_EVENT = 'truevolt:auth-state-changed'

export function getStoredAccountUser(): AccountUser | null {
  if (typeof window === 'undefined') return null
  const savedUser = window.sessionStorage.getItem(SESSION_KEY)
  if (!window.sessionStorage.getItem(TOKEN_KEY)) return null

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
  accessToken: string,
) {
  window.localStorage.removeItem(SESSION_KEY)
  window.localStorage.removeItem(TOKEN_KEY)
  window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(user))
  window.sessionStorage.setItem(TOKEN_KEY, accessToken)
  window.dispatchEvent(new Event(AUTH_EVENT))
}

export function getStoredAuthToken(): string | null {
  if (typeof window === 'undefined') return null
  return window.sessionStorage.getItem(TOKEN_KEY)
}

export function syncAuthUser(user: AccountUser) {
  window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(user))
  window.dispatchEvent(new Event(AUTH_EVENT))
}

export function clearStoredAccountUser() {
  window.localStorage.removeItem(SESSION_KEY)
  window.localStorage.removeItem(TOKEN_KEY)
  window.sessionStorage.removeItem(SESSION_KEY)
  window.sessionStorage.removeItem(TOKEN_KEY)
  window.localStorage.removeItem('truevolt_mock_user')
  window.sessionStorage.removeItem('truevolt_mock_user')
  window.dispatchEvent(new Event(AUTH_EVENT))
}

export function endAuthSession() {
  clearStoredAccountUser()
}

export function subscribeToAuthSession(callback: () => void) {
  window.addEventListener(AUTH_EVENT, callback)
  return () => window.removeEventListener(AUTH_EVENT, callback)
}
