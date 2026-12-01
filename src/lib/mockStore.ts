import type { CartLine } from '../features/storefront/StoreOverlay'
import type { Product } from '../features/storefront/mockData'

const CART_KEY = 'truevolt_mock_cart'
const WISHLIST_KEY = 'truevolt_mock_wishlist'
const STORE_EVENT = 'truevolt:store-updated'

function readJSON<T>(key: string, fallback: T): T {
  const saved = window.localStorage.getItem(key)
  if (!saved) return fallback

  try {
    return JSON.parse(saved) as T
  } catch {
    window.localStorage.removeItem(key)
    return fallback
  }
}

function notifyStoreUpdated() {
  window.dispatchEvent(new Event(STORE_EVENT))
}

export function readCart(): CartLine[] {
  const lines: unknown = readJSON(CART_KEY, [])
  if (!Array.isArray(lines)) return []

  return lines.filter(
    (line): line is CartLine =>
      typeof line === 'object' &&
      line !== null &&
      'productId' in line &&
      typeof line.productId === 'number' &&
      'quantity' in line &&
      typeof line.quantity === 'number' &&
      Number.isInteger(line.quantity) &&
      line.quantity > 0,
  )
}

export function readWishlist(): number[] {
  const ids: unknown = readJSON(WISHLIST_KEY, [])
  return Array.isArray(ids)
    ? ids.filter((id): id is number => typeof id === 'number')
    : []
}

export function readCartCount(): number {
  return readCart().reduce((count, line) => count + line.quantity, 0)
}

export function addMockCartItem(product: Product) {
  const lines = readCart()
  const existing = lines.find((line) => line.productId === product.id)
  const next = existing
    ? lines.map((line) =>
        line.productId === product.id
          ? { ...line, quantity: Math.min(line.quantity + 1, product.stock) }
          : line,
      )
    : [...lines, { productId: product.id, quantity: 1 }]

  window.localStorage.setItem(CART_KEY, JSON.stringify(next))
  notifyStoreUpdated()
}

export function toggleMockWishlist(product: Product): boolean {
  const current = readWishlist()
  const isSaved = current.includes(product.id)
  const next = isSaved
    ? current.filter((id) => id !== product.id)
    : [...current, product.id]

  window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(next))
  notifyStoreUpdated()
  return !isSaved
}

export function subscribeToStore(callback: () => void) {
  window.addEventListener(STORE_EVENT, callback)
  window.addEventListener('storage', callback)

  return () => {
    window.removeEventListener(STORE_EVENT, callback)
    window.removeEventListener('storage', callback)
  }
}

export function readMockOrders(): string[] {
  const orders: unknown = readJSON('truevolt_mock_orders', [])
  return Array.isArray(orders)
    ? orders.filter((order): order is string => typeof order === 'string')
    : []
}
