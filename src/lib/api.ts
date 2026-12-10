import { backendUrl } from './backendUrl'
import { getStoredAuthToken } from './authSession'

export type ApiUser = {
  id: string
  email: string
  name: string
}

export type ApiCartLine = {
  productId: number
  quantity: number
}

export type ApiOrderItem = {
  productId: number
  name: string
  image: string
  price: number
  quantity: number
}

export type ApiOrder = {
  id: string
  status: string
  date: string
  subtotal: number
  shipping: number
  total: number
  items: ApiOrderItem[]
}

type ApiErrorPayload = {
  error?: string
  fields?: Record<string, string>
}

export class ApiError extends Error {
  fields?: Record<string, string>
  status?: number

  constructor(message: string, fields?: Record<string, string>, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.fields = fields
    this.status = status
  }
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers)
  const accessToken = getStoredAuthToken()
  if (accessToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${accessToken}`)
  }
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  let response: Response
  try {
    response = await fetch(backendUrl(`/api${path}`), {
      ...init,
      headers,
      credentials: 'omit',
    })
  } catch {
    throw new ApiError(
      'PrimeCart could not reach the server. Check your connection and try again.',
    )
  }
  const responseText = await response.text()
  let payload: unknown = {}
  if (responseText) {
    try {
      payload = JSON.parse(responseText) as unknown
    } catch {
      if (response.ok) {
        throw new ApiError('The server returned an unreadable response. Please try again.')
      }
    }
  }

  if (!response.ok) {
    const errorPayload =
      typeof payload === 'object' && payload !== null
        ? (payload as ApiErrorPayload)
        : {}
    throw new ApiError(
      errorPayload.error ?? `Request failed (${response.status}).`,
      errorPayload.fields,
      response.status,
    )
  }

  return payload as T
}

export async function updateCartOnServer(items: ApiCartLine[]) {
  return apiRequest<{ items: ApiCartLine[] }>('/cart', {
    method: 'PUT',
    body: JSON.stringify({ items }),
  })
}

export async function updateWishlistOnServer(productIds: number[]) {
  return apiRequest<{ productIds: number[] }>('/wishlist', {
    method: 'PUT',
    body: JSON.stringify({ productIds }),
  })
}
