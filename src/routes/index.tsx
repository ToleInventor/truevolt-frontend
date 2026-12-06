import { useEffect, useState } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import '../App.css'
import {
  endAuthSession,
  getStoredAccountUser,
  hasStoredAccountUser,
  subscribeToAuthSession,
} from '../lib/authSession'
import type { AccountUser } from '../lib/authSession'
import { collectionTitles } from '../features/storefront/catalogTypes'
import type { Product, StoreCollection } from '../features/storefront/catalogTypes'
import {
  AuthBanner,
  CategorySection,
  HeroCarousel,
  ProductSection,
  StoreSidebar,
} from '../features/storefront/StorefrontSections'
import {
  ProductDetailsModal,
  StoreOverlay,
} from '../features/storefront/StoreOverlay'
import type { CartLine } from '../features/storefront/StoreOverlay'
import type { StorePanel } from '../features/storefront/StorefrontHeader'
import { StorePageLayout } from '../features/storefront/StorePageLayout'
import {
  loadAccountStore,
  persistCart,
  persistWishlist,
} from '../lib/storeApi'
import { useProductCatalog } from '../lib/useProductCatalog'
import { useCategoryCatalog } from '../lib/useCategoryCatalog'
import { toastInfo, toastSuccess } from '../lib/toast'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  const navigate = useNavigate()
  const products = useProductCatalog()
  const categories = useCategoryCatalog()
  const [user, setUser] = useState<AccountUser | null>(() => getStoredAccountUser())
  const [cart, setCart] = useState<CartLine[]>([])
  const [wishlist, setWishlist] = useState<number[]>([])
  const [panel, setPanel] = useState<StorePanel | null>(null)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)

  useEffect(() =>
    subscribeToAuthSession(() => setUser(getStoredAccountUser())),
  [])

  useEffect(() => {
    let active = true
    loadAccountStore()
      .then((store) => {
        if (!active) return
        setCart(store.cart)
        setWishlist(store.wishlist)
      })
      .catch((error: unknown) => {
        toastInfo(
          'Your saved items could not be loaded',
          error instanceof Error ? error.message : 'Please try again.',
        )
      })
    return () => {
      active = false
    }
  }, [])

  const navigateCollection = (nextCollection: StoreCollection) => {
    if (nextCollection === 'deals') {
      void navigate({ to: '/deals' })
      return
    }

    void navigate({
      to: '/shop',
      search: {
        collection: nextCollection,
        category: '',
        query: '',
        panel: '',
      },
    })
  }

  const selectCategory = (nextCategory: string) => {
    void navigate({
      to: '/shop',
      search: {
        collection: 'all',
        category: nextCategory,
        query: '',
        panel: '',
      },
    })
  }

  const saveCart = async (nextCart: CartLine[]) => {
    try {
      const savedCart = await persistCart(nextCart)
      setCart(savedCart)
    } catch (error) {
      toastInfo(
        'Cart could not be updated',
        error instanceof Error ? error.message : 'Please try again.',
      )
      if (!hasStoredAccountUser()) void navigate({ to: '/login' })
    }
  }

  const addToCart = (product: Product) => {
    if (product.stock < 1) return
    if (!hasStoredAccountUser()) {
      toastInfo('Sign in to save your cart', 'Your cart is stored with your PrimeCart account.')
      void navigate({ to: '/login' })
      return
    }
    const existing = cart.find((line) => line.productId === product.id)
    const nextCart = existing
      ? cart.map((line) =>
          line.productId === product.id
            ? { ...line, quantity: Math.min(line.quantity + 1, product.stock) }
            : line,
        )
      : [...cart, { productId: product.id, quantity: 1 }]
    void persistCart(nextCart)
      .then(setCart)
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
    const wasSaved = wishlist.includes(product.id)
    const nextWishlist = wasSaved
      ? wishlist.filter((id) => id !== product.id)
      : [...wishlist, product.id]
    void persistWishlist(nextWishlist)
      .then(setWishlist)
      .then(() =>
        toastSuccess(
          wasSaved ? 'Removed from wishlist' : 'Saved for later',
          product.name,
        ),
      )
      .catch((error: unknown) =>
        toastInfo(
          'Wishlist could not be updated',
          error instanceof Error ? error.message : 'Please try again.',
        ),
      )
  }

  const handleLogout = () => {
    endAuthSession()
    setUser(null)
    setCart([])
    setWishlist([])
    setPanel(null)
  }

  const openAccount = () => {
    if (user) {
      setPanel('account')
      return
    }

    void navigate({ to: '/login' })
  }

  return (
    <StorePageLayout
      active="home"
      title="PrimeCart home"
      onAccount={openAccount}
      onNotifications={() => setPanel('notifications')}
      onSignOut={handleLogout}
    >
      {!user && (
        <AuthBanner
          onLogin={() => navigate({ to: '/login' })}
          onSignup={() => navigate({ to: '/signup' })}
        />
      )}

      <HeroCarousel products={products} onShop={setSelectedProduct} />

      <div className="pageLayout">
        <StoreSidebar
          categories={categories}
          isOpen={false}
          onCategory={selectCategory}
          onNavigateCollection={navigateCollection}
        />

        <div className="mainContent">
          <CategorySection
            categories={categories}
            onCategory={selectCategory}
            onShowAll={() => navigateCollection('all')}
          />
          <ProductSection
            products={products}
            title={collectionTitles.all}
            isWishlist={(product) => wishlist.includes(product.id)}
            onAddToCart={addToCart}
            onClearFilters={() => navigateCollection('all')}
            onOpenProduct={setSelectedProduct}
            onShowAll={() => navigateCollection('all')}
            onToggleWishlist={toggleWishlist}
          />
        </div>
      </div>

      {panel && (
        <StoreOverlay
          cart={cart}
          onAddToCart={addToCart}
          onChangeQuantity={(productId, change) => {
            void saveCart(
              cart.flatMap((line) => {
                if (line.productId !== productId) return [line]
                const product = products.find((item) => item.id === productId)
                const quantity = Math.min(
                  line.quantity + change,
                  product?.stock ?? line.quantity,
                )
                return quantity > 0 ? [{ ...line, quantity }] : []
              }),
            )
          }}
          onClose={() => setPanel(null)}
          onRemoveFromCart={(productId) =>
            void saveCart(cart.filter((line) => line.productId !== productId))
          }
          onRemoveFromWishlist={(productId) =>
            void persistWishlist(wishlist.filter((id) => id !== productId))
              .then(setWishlist)
              .catch((error: unknown) =>
                toastInfo(
                  'Wishlist could not be updated',
                  error instanceof Error ? error.message : 'Please try again.',
                ),
              )
          }
          panel={panel}
          products={products}
          wishlist={wishlist}
          user={user}
        />
      )}

      {selectedProduct && (
        <ProductDetailsModal
          product={selectedProduct}
          isWishlisted={wishlist.includes(selectedProduct.id)}
          onAddToCart={addToCart}
          onClose={() => setSelectedProduct(null)}
          onToggleWishlist={toggleWishlist}
        />
      )}
    </StorePageLayout>
  )
}
