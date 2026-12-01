import { useEffect, useMemo, useState } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { IoFilterOutline, IoSearchOutline } from 'react-icons/io5'
import { StoreOverlay, type CartLine } from '../features/storefront/StoreOverlay'
import { StorePageLayout } from '../features/storefront/StorePageLayout'
import { StoreProductGrid } from '../features/storefront/StoreProductGrid'
import { StoreImage } from '../features/storefront/StoreImage'
import {
  categories,
  collectionTitles,
  products,
  type StoreCollection,
} from '../features/storefront/mockData'
import {
  readCart,
  readCartCount,
  readMockOrders,
  readWishlist,
  subscribeToStore,
} from '../lib/mockStore'
import { toastSuccess } from '../lib/toast'
import '../App.css'

const collections: StoreCollection[] = [
  'all',
  'new',
  'deals',
  'bestsellers',
  'trending',
  'gifts',
  'wishlist',
]

export const Route = createFileRoute('/shop')({
  validateSearch: (search: Record<string, unknown>) => ({
    collection: collections.includes(search.collection as StoreCollection)
      ? (search.collection as StoreCollection)
      : 'all',
    category: typeof search.category === 'string' ? search.category : '',
    query: typeof search.query === 'string' ? search.query : '',
    panel:
      search.panel === 'cart' || search.panel === 'wishlist'
        ? search.panel
        : '',
  }),
  component: ShopPage,
})

function ShopPage() {
  const navigate = useNavigate()
  const search = Route.useSearch()
  const [sort, setSort] = useState('featured')
  const [cart, setCart] = useState<CartLine[]>(() => readCart())
  const [wishlist, setWishlist] = useState<number[]>(() => readWishlist())
  const [activePanel, setActivePanel] = useState<'cart' | 'wishlist' | null>(
    () => search.panel || null,
  )
  const [cartCount, setCartCount] = useState(() => readCartCount())

  useEffect(() => {
    const syncStore = () => {
      setCart(readCart())
      setWishlist(readWishlist())
      setCartCount(readCartCount())
    }
    return subscribeToStore(syncStore)
  }, [])

  useEffect(() => {
    if (search.panel) setActivePanel(search.panel)
  }, [search.panel])

  const shownProducts = useMemo(() => {
    const filtered = products.filter((product) => {
      const byCollection =
        search.collection === 'all' ||
        search.collection === 'wishlist' ||
        product.collections.includes(search.collection)
      const byCategory = !search.category || product.category === search.category
      const byWishlist =
        search.collection !== 'wishlist' ||
        wishlist.includes(product.id)
      const query = search.query.trim().toLowerCase()
      const bySearch =
        !query ||
        `${product.name} ${product.category} ${product.description}`
          .toLowerCase()
          .includes(query)
      return byCollection && byCategory && byWishlist && bySearch
    })

    if (sort === 'price-low') return filtered.sort((a, b) => a.price - b.price)
    if (sort === 'price-high') return filtered.sort((a, b) => b.price - a.price)
    if (sort === 'rating') return filtered.sort((a, b) => b.rating - a.rating)
    return filtered
  }, [search.category, search.collection, search.query, sort, wishlist])

  const setCategory = (category: string) => {
    void navigate({
      to: '/shop',
      search: { collection: 'all', category, query: '', panel: '' },
    })
  }

  const updateCart = (nextCart: CartLine[]) => {
    window.localStorage.setItem('truevolt_mock_cart', JSON.stringify(nextCart))
    window.dispatchEvent(new Event('truevolt:store-updated'))
  }

  const changeQuantity = (productId: number, change: number) => {
    const product = products.find((item) => item.id === productId)
    updateCart(
      cart.flatMap((line) => {
        if (line.productId !== productId) return [line]
        const quantity = Math.min(line.quantity + change, product?.stock ?? 99)
        return quantity > 0 ? [{ ...line, quantity }] : []
      }),
    )
  }

  const completeDemoOrder = () => {
    if (!cart.length) return
    const orderNumber = `TV-${Date.now().toString().slice(-6)}`
    const orders = readMockOrders()
    window.localStorage.setItem(
      'truevolt_mock_orders',
      JSON.stringify([...orders, orderNumber]),
    )
    updateCart([])
    setActivePanel(null)
    toastSuccess('Order placed', `${orderNumber} · Demo order confirmed`)
    void navigate({
      to: '/orders',
      search: { order: orderNumber },
    })
  }

  const closePanel = () => {
    setActivePanel(null)
    void navigate({
      to: '/shop',
      search: {
        collection: search.collection,
        category: search.category,
        query: search.query,
        panel: '',
      },
      replace: true,
    })
  }

  const title = search.query
    ? `Results for “${search.query}”`
    : search.category
      ? search.category
      : collectionTitles[search.collection]

  return (
    <StorePageLayout active="shop" title="Shop TrueVolt">
      <section className="catalogHero">
        <div className="catalogHeroCopy">
          <span className="pageEyebrow">The TrueVolt edit</span>
          <h1>Find your next<br />everyday favorite.</h1>
          <p>Thoughtful essentials, useful tech, and little upgrades worth keeping.</p>
          <div className="catalogHeroBadges">
            <span>Free shipping over $50</span>
            <span>30-day easy returns</span>
          </div>
        </div>
        <div className="catalogHeroVisual">
          <StoreImage
            src="https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=1200&q=85"
            alt="Curated everyday accessories and technology"
          />
          <span>CURATED FOR YOUR EVERYDAY</span>
        </div>
      </section>

      <nav className="catalogCategoryRail" aria-label="Shop by category">
        <button
          className={!search.category ? 'selected' : ''}
          type="button"
          onClick={() => setCategory('')}
        >
          All essentials
        </button>
        {categories.map((category) => (
          <button
            className={search.category === category.name ? 'selected' : ''}
            key={category.name}
            type="button"
            onClick={() => setCategory(category.name)}
          >
            {category.name}
          </button>
        ))}
      </nav>

      <section className="catalogContent">
        <div className="catalogTitleRow">
          <div>
            <span className="pageEyebrow">
              {shownProducts.length} hand-picked finds
            </span>
            <h2>{title}</h2>
            <p>Useful things, beautifully considered.</p>
          </div>
          <label className="sortSelect">
            <IoFilterOutline />
            <span>Sort by</span>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              aria-label="Sort products"
            >
              <option value="featured">Featured</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
              <option value="rating">Top rated</option>
            </select>
          </label>
        </div>

        {search.query && (
          <div className="searchSummary">
            <IoSearchOutline />
            Showing results for <strong>{search.query}</strong>
            <button
              type="button"
              onClick={() =>
                void navigate({
                  to: '/shop',
                  search: {
                    collection: 'all',
                    category: '',
                    query: '',
                    panel: '',
                  },
                })
              }
            >
              Clear search
            </button>
          </div>
        )}

        <StoreProductGrid
          products={shownProducts}
          emptyTitle="Nothing in this collection yet"
        />
      </section>

      {activePanel && (
        <StoreOverlay
          cart={cart}
          onAddToCart={(product) => {
            const existing = cart.find((line) => line.productId === product.id)
            updateCart(
              existing
                ? cart.map((line) =>
                    line.productId === product.id
                      ? { ...line, quantity: Math.min(line.quantity + 1, product.stock) }
                      : line,
                  )
                : [...cart, { productId: product.id, quantity: 1 }],
            )
            toastSuccess('Added to your bag', product.name)
          }}
          onChangeQuantity={changeQuantity}
          onCheckout={completeDemoOrder}
          onClose={closePanel}
          onRemoveFromCart={(productId) =>
            updateCart(cart.filter((line) => line.productId !== productId))
          }
          onRemoveFromWishlist={(productId) => {
            const next = readWishlist().filter((id) => id !== productId)
            window.localStorage.setItem(
              'truevolt_mock_wishlist',
              JSON.stringify(next),
            )
            window.dispatchEvent(new Event('truevolt:store-updated'))
          }}
          panel={activePanel}
          products={products}
          user={null}
          wishlist={wishlist}
        />
      )}
      <div className="catalogCartStatus" aria-live="polite">
        {cartCount ? `${cartCount} items in your bag` : ''}
      </div>
    </StorePageLayout>
  )
}
