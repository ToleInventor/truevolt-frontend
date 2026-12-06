import type { CartLine } from '../features/storefront/StoreOverlay'
import type { Product } from '../features/storefront/catalogTypes'
import { apiRequest, updateCartOnServer, updateWishlistOnServer } from './api'
import { hasStoredAccountUser } from './authSession'

const STORE_EVENT = 'primecart:account-store-updated'

function requireAccount() {
  if (!hasStoredAccountUser()) {
    throw new Error('Sign in to save your cart and wishlist to your account.')
  }
}

function notifyStoreUpdated() {
  window.dispatchEvent(new Event(STORE_EVENT))
}

export function announceStoreUpdate() {
  notifyStoreUpdated()
}

export async function loadCart(): Promise<CartLine[]> {
  if (!hasStoredAccountUser()) return []
  const { items } = await apiRequest<{ items: CartLine[] }>('/cart')
  return items
}

export async function loadWishlist(): Promise<number[]> {
  if (!hasStoredAccountUser()) return []
  const { productIds } = await apiRequest<{ productIds: number[] }>('/wishlist')
  return productIds
}

export async function loadAccountStore() {
  if (!hasStoredAccountUser()) return { cart: [], wishlist: [] }
  const [cart, wishlist] = await Promise.all([loadCart(), loadWishlist()])
  return { cart, wishlist }
}

export async function persistCart(lines: CartLine[]) {
  requireAccount()
  const { items } = await updateCartOnServer(lines)
  notifyStoreUpdated()
  return items
}

export async function persistWishlist(productIds: number[]) {
  requireAccount()
  const { productIds: savedIds } = await updateWishlistOnServer(productIds)
  notifyStoreUpdated()
  return savedIds
}

export async function addCartItem(product: Product) {
  requireAccount()
  const cart = await loadCart()
  const existing = cart.find((line) => line.productId === product.id)
  const next = existing
    ? cart.map((line) =>
        line.productId === product.id
          ? { ...line, quantity: Math.min(line.quantity + 1, product.stock) }
          : line,
      )
    : [...cart, { productId: product.id, quantity: 1 }]
  return persistCart(next)
}

export async function toggleWishlistItem(productId: number) {
  requireAccount()
  const current = await loadWishlist()
  const isSaved = current.includes(productId)
  const next = isSaved
    ? current.filter((id) => id !== productId)
    : [...current, productId]
  await persistWishlist(next)
  return !isSaved
}

export function subscribeToStore(callback: () => void) {
  window.addEventListener(STORE_EVENT, callback)
  return () => window.removeEventListener(STORE_EVENT, callback)
}
