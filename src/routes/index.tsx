import { useEffect, useState } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import '../App.css'
import { endMockSession, getMockUser, type MockUser } from '../lib/mockAuth'
import {
  categories,
  collectionTitles,
  products,
  type Product,
  type StoreCollection,
} from '../features/storefront/mockData'
import {
  AuthBanner,
  CategorySection,
  CheckoutSuccess,
  HeroCarousel,
  ProductSection,
  StoreSidebar,
} from '../features/storefront/StorefrontSections'
import {
  ProductDetailsModal,
  StoreOverlay,
  type CartLine,
} from '../features/storefront/StoreOverlay'
import type { StorePanel } from '../features/storefront/StorefrontHeader'
import { StorePageLayout } from '../features/storefront/StorePageLayout'
import { toastSuccess } from '../lib/toast'

export const Route = createFileRoute('/')({
  component: Home,
})

function readStored<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  const savedValue = window.localStorage.getItem(key)
  if (!savedValue) return fallback

  try {
    return JSON.parse(savedValue) as T
  } catch {
    window.localStorage.removeItem(key)
    return fallback
  }
}

function Home() {
  const navigate = useNavigate()
  const [user, setUser] = useState<MockUser | null>(() => getMockUser())
  const [cart, setCart] = useState<CartLine[]>(() =>
    readStored('truevolt_mock_cart', []),
  )
  const [wishlist, setWishlist] = useState<number[]>(() =>
    readStored('truevolt_mock_wishlist', []),
  )
  const [panel, setPanel] = useState<StorePanel | null>(null)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [confirmedOrder, setConfirmedOrder] = useState<string | null>(null)

  useEffect(() => {
    window.localStorage.setItem('truevolt_mock_cart', JSON.stringify(cart))
    window.dispatchEvent(new Event('truevolt:store-updated'))
  }, [cart])

  useEffect(() => {
    window.localStorage.setItem('truevolt_mock_wishlist', JSON.stringify(wishlist))
    window.dispatchEvent(new Event('truevolt:store-updated'))
  }, [wishlist])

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

  const addToCart = (product: Product) => {
    if (product.stock < 1) return

    setCart((current) => {
      const existingLine = current.find((line) => line.productId === product.id)
      return existingLine
        ? current.map((line) =>
            line.productId === product.id
              ? { ...line, quantity: Math.min(line.quantity + 1, product.stock) }
              : line,
          )
        : [...current, { productId: product.id, quantity: 1 }]
    })
    toastSuccess(product.name, `${product.name} Added to cart successfully!🎉🎉`)
  }

  const toggleWishlist = (product: Product) => {
    const wasSaved = wishlist.includes(product.id)
    setWishlist((current) =>
      wasSaved
        ? current.filter((id) => id !== product.id)
        : [...current, product.id],
    )
    toastSuccess(
      wasSaved ? 'Removed from wishlist' : 'Saved for later',
      product.name,
    )
  }

  const handleLogout = () => {
    endMockSession()
    setUser(null)
  }

  const openAccount = () => {
    if (user) {
      setPanel('account')
      return
    }

    void navigate({ to: '/login' })
  }

  const handleCheckout = () => {
    if (cart.length === 0) return
    const orderNumber = `TV-${Date.now().toString().slice(-6)}`
    const orders = readStored<string[]>('truevolt_mock_orders', [])
    window.localStorage.setItem(
      'truevolt_mock_orders',
      JSON.stringify([...orders, orderNumber]),
    )
    setCart([])
    setPanel(null)
    setConfirmedOrder(orderNumber)
    toastSuccess('Order placed', `${orderNumber} · Demo order confirmed`)
  }

  return (
    <StorePageLayout
      active="home"
      title="TrueVolt home"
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

      {confirmedOrder && (
        <CheckoutSuccess
          orderNumber={confirmedOrder}
          onClose={() => setConfirmedOrder(null)}
        />
      )}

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
          onChangeQuantity={(productId, change) =>
            setCart((current) =>
              current.flatMap((line) => {
                if (line.productId !== productId) return [line]
                const product = products.find((item) => item.id === productId)
                const quantity = Math.min(
                  line.quantity + change,
                  product?.stock ?? line.quantity,
                )
                return quantity > 0 ? [{ ...line, quantity }] : []
              }),
            )
          }
          onCheckout={handleCheckout}
          onClose={() => setPanel(null)}
          onRemoveFromCart={(productId) =>
            setCart((current) => current.filter((line) => line.productId !== productId))
          }
          onRemoveFromWishlist={(productId) =>
            setWishlist((current) => current.filter((id) => id !== productId))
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
