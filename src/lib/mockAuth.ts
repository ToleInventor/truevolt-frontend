export type MockUser = {
  email: string
  name: string
}

const SESSION_KEY = 'truevolt_mock_user'

export function getMockUser(): MockUser | null {
  if (typeof window === 'undefined') return null
  const savedUser =
    window.localStorage.getItem(SESSION_KEY) ??
    window.sessionStorage.getItem(SESSION_KEY)

  if (!savedUser) return null

  try {
    return JSON.parse(savedUser) as MockUser
  } catch {
    window.localStorage.removeItem(SESSION_KEY)
    window.sessionStorage.removeItem(SESSION_KEY)
    return null
  }
}

export function startMockSession(
  email: string,
  name?: string,
  remember = true,
): MockUser {
  const user = {
    email: email.trim().toLowerCase(),
    name: name?.trim() || email.trim().split('@')[0] || 'TrueVolt shopper',
  }

  const storage = remember ? window.localStorage : window.sessionStorage
  const otherStorage = remember ? window.sessionStorage : window.localStorage
  otherStorage.removeItem(SESSION_KEY)
  storage.setItem(SESSION_KEY, JSON.stringify(user))
  return user
}

export function endMockSession() {
  window.localStorage.removeItem(SESSION_KEY)
  window.sessionStorage.removeItem(SESSION_KEY)
}
