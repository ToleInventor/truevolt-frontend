import { useEffect, useState } from 'react'
import type { Product } from './mockData'
import {
  readWishlist,
  subscribeToStore,
  toggleMockWishlist,
  addMockCartItem,
} from '../../lib/mockStore'
import { toastSuccess } from '../../lib/toast'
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
  const [wishlist, setWishlist] = useState<number[]>(() => readWishlist())
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)

  useEffect(() => {
    const updateWishlist = () => setWishlist(readWishlist())
    return subscribeToStore(updateWishlist)
  }, [])

  const addToCart = (product: Product) => {
    addMockCartItem(product)
    toastSuccess('Added to your bag', product.name)
  }

  const toggleWishlist = (product: Product) => {
    const added = toggleMockWishlist(product)
    toastSuccess(
      added ? 'Saved for later' : 'Removed from wishlist',
      product.name,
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
