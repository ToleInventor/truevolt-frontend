import { useEffect, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import type { Product } from './catalogTypes'
import {
  addCartItem,
  loadWishlist,
  subscribeToStore,
  toggleWishlistItem,
} from '../../lib/storeApi'
import { hasStoredAccountUser } from '../../lib/authSession'
import { toastInfo, toastSuccess } from '../../lib/toast'
import { ProductCard } from './ProductCard'
import { ProductDetailsModal } from './StoreOverlay'

export function StoreProductGrid({
  products,
  emptyTitle = 'No products found',
  emptyMessage = 'Try a different search or browse the full collection.',
}: {
  products: Product[]
  emptyTitle?: string
  emptyMessage?: string
}) {
  const navigate = useNavigate()
  const [wishlist, setWishlist] = useState<number[]>([])
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)

  useEffect(() => {
    let active = true
    const updateWishlist = () =>
      loadWishlist()
        .then((ids) => {
          if (active) setWishlist(ids)
        })
        .catch((error: unknown) =>
          toastInfo(
            'Wishlist could not be loaded',
            error instanceof Error ? error.message : 'Please try again.',
          ),
        )
    void updateWishlist()
    const unsubscribe = subscribeToStore(() => void updateWishlist())
    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  const addToCart = (product: Product) => {
    if (!hasStoredAccountUser()) {
      toastInfo('Sign in to save your cart', 'Your cart is stored with your PrimeCart account.')
      void navigate({ to: '/login' })
      return
    }
    void addCartItem(product)
      .then(() => toastSuccess('Added to your cart', product.name))
      .catch((error: unknown) =>
        toastInfo(
          'Cart could not be updated',
          error instanceof Error ? error.message : 'Please try again.',
        ),
      )
  }

  const toggleWishlist = (product: Product) => {
    if (!hasStoredAccountUser()) {
      toastInfo('Sign in to save favorites', 'Your wishlist is stored with your PrimeCart account.')
      void navigate({ to: '/login' })
      return
    }
    void toggleWishlistItem(product.id)
      .then(async (added) => {
        setWishlist(await loadWishlist())
        toastSuccess(
          added ? 'Saved for later' : 'Removed from wishlist',
          product.name,
        )
      })
      .catch((error: unknown) =>
        toastInfo(
          'Wishlist could not be updated',
          error instanceof Error ? error.message : 'Please try again.',
        ),
      )
  }

  if (!products.length) {
    return (
      <div className="catalogEmpty">
        <span className="catalogEmptyIcon">⌕</span>
        <h2>{emptyTitle}</h2>
        <p>{emptyMessage}</p>
      </div>
    )
  }

  return (
    <>
      <div className="productGrid catalogProductGrid">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            isWishlisted={wishlist.includes(product.id)}
            onAddToCart={addToCart}
            onToggleWishlist={toggleWishlist}
            onOpenProduct={setSelectedProduct}
          />
        ))}
      </div>

      {selectedProduct && (
        <ProductDetailsModal
          product={selectedProduct}
          isWishlisted={wishlist.includes(selectedProduct.id)}
          onAddToCart={addToCart}
          onClose={() => setSelectedProduct(null)}
          onToggleWishlist={toggleWishlist}
        />
      )}
    </>
  )
}
