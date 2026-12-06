import { useEffect, useMemo, useState } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import {
  IoChevronBack,
  IoChevronForward,
  IoFilterOutline,
  IoSearchOutline,
} from 'react-icons/io5'
import { StoreOverlay } from '../features/storefront/StoreOverlay'
import type { CartLine } from '../features/storefront/StoreOverlay'
import { StorePageLayout } from '../features/storefront/StorePageLayout'
import { StoreProductGrid } from '../features/storefront/StoreProductGrid'
import { StoreImage } from '../features/storefront/StoreImage'
import { collectionTitles } from '../features/storefront/catalogTypes'
import type { StoreCollection } from '../features/storefront/catalogTypes'
import { hasStoredAccountUser } from '../lib/authSession'
import {
  loadAccountStore,
  persistCart,
  persistWishlist,
  subscribeToStore,
} from '../lib/storeApi'
import { useProductCatalog } from '../lib/useProductCatalog'
import { useCategoryCatalog } from '../lib/useCategoryCatalog'
import { toastInfo, toastSuccess } from '../lib/toast'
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
const productsPerPage = 12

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
        : undefined,
  }),
  component: ShopPage,
})

function ShopPage() {
  const navigate = useNavigate()
  const search = Route.useSearch()
  const products = useProductCatalog()
  const categories = useCategoryCatalog()
  const [sort, setSort] = useState('featured')
  const [currentPage, setCurrentPage] = useState(1)
  const [cart, setCart] = useState<CartLine[]>([])
  const [wishlist, setWishlist] = useState<number[]>([])
  const [activePanel, setActivePanel] = useState<'cart' | 'wishlist' | null>(
    () =>
      search.panel === 'cart' || search.panel === 'wishlist'
        ? search.panel
        : null,
  )

  useEffect(() => {
    let active = true
    const syncStore = () =>
      loadAccountStore()
      .then((store) => {
        if (!active) return
        setCart(store.cart)
        setWishlist(store.wishlist)
      })
      .catch((error: unknown) =>
        toastInfo(
          'Your cart and wishlist could not be loaded',
          error instanceof Error ? error.message : 'Please try again.',
        ),
      )
    void syncStore()
    const unsubscribe = subscribeToStore(() => void syncStore())
    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (search.panel === 'cart' || search.panel === 'wishlist') {
      setActivePanel(search.panel)
    }
  }, [search.panel])

  useEffect(() => {
    setCurrentPage(1)
  }, [search.category, search.collection, search.query, sort, wishlist])

  const shownProducts = useMemo(() => {
    const filtered = products.filter((product) => {
      const byCollection =
        search.collection === 'all' ||
        search.collection === 'wishlist' ||
        product.collections.includes(search.collection)
      const byCategory =
        !search.category || product.category === search.category
      const byWishlist =
        search.collection !== 'wishlist' || wishlist.includes(product.id)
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

  const pageCount = Math.ceil(shownProducts.length / productsPerPage)
  const visiblePage = Math.min(currentPage, Math.max(pageCount, 1))
  const visibleProducts = shownProducts.slice(
    (visiblePage - 1) * productsPerPage,
    visiblePage * productsPerPage,
  )
  const firstVisibleProduct = shownProducts.length
    ? (visiblePage - 1) * productsPerPage + 1
    : 0
  const lastVisibleProduct = Math.min(
    visiblePage * productsPerPage,
    shownProducts.length,
  )

  const setCategory = (category: string) => {
    void navigate({
      to: '/shop',
      search: { collection: 'all', category, query: '', panel: '' },
    })
  }

  const updateCart = async (nextCart: CartLine[]): Promise<boolean> => {
    try {
      setCart(await persistCart(nextCart))
      return true
    } catch (error) {
      toastInfo(
        'Cart could not be updated',
        error instanceof Error ? error.message : 'Please try again.',
      )
      if (!hasStoredAccountUser()) void navigate({ to: '/login' })
      return false
    }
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
    <StorePageLayout active="shop" title="Shop PrimeCart">
      <section className="catalogHero">
        <div className="catalogHeroCopy">
          <span className="pageEyebrow">The PrimeCart edit</span>
          <h1>
            Find your next
            <br />
            everyday favorite.
          </h1>
          <p>
            Thoughtful essentials, useful tech, and little upgrades worth
            keeping.
          </p>
          <div className="catalogHeroBadges">
            <span>Free shipping over $50</span>
            <span>Products managed by PrimeCart</span>
          </div>
        </div>
        <div className="catalogHeroVisual">
          {(categories.find((category) => category.image)?.image ||
            products.find((product) => product.image)?.image) && (
            <StoreImage
              src={
                categories.find((category) => category.image)?.image ||
                products.find((product) => product.image)?.image
              }
              alt="PrimeCart catalog"
            />
          )}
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
          products={visibleProducts}
          emptyTitle="Nothing in this collection yet"
        />
        {pageCount > 1 && (
          <nav className="catalogPagination" aria-label="Product pages">
            <span>
              Showing {firstVisibleProduct}–{lastVisibleProduct} of{' '}
              {shownProducts.length} products
            </span>
            <div className="catalogPaginationControls">
              <button
                type="button"
                aria-label="Previous page"
                disabled={visiblePage === 1}
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              >
                <IoChevronBack />
              </button>
              <span aria-live="polite">
                Page {visiblePage} of {pageCount}
              </span>
              <button
                type="button"
                aria-label="Next page"
                disabled={visiblePage === pageCount}
                onClick={() =>
                  setCurrentPage((page) => Math.min(pageCount, page + 1))
                }
              >
                <IoChevronForward />
              </button>
            </div>
          </nav>
        )}
      </section>

      {activePanel && (
        <StoreOverlay
          cart={cart}
          onAddToCart={(product) => {
            const existing = cart.find((line) => line.productId === product.id)
            const nextCart = existing
                ? cart.map((line) =>
                    line.productId === product.id
                      ? {
                          ...line,
                          quantity: Math.min(line.quantity + 1, product.stock),
                        }
                      : line,
                  )
                : [...cart, { productId: product.id, quantity: 1 }]
            void updateCart(nextCart).then((updated) => {
              if (updated) toastSuccess('Added to your bag', product.name)
            })
          }}
          onChangeQuantity={changeQuantity}
          onClose={closePanel}
          onRemoveFromCart={(productId) =>
            updateCart(cart.filter((line) => line.productId !== productId))
          }
          onRemoveFromWishlist={(productId) => {
            void persistWishlist(
              wishlist.filter((id) => id !== productId),
            )
              .then(setWishlist)
              .catch((error: unknown) =>
              toastInfo(
                'Wishlist could not be updated',
                error instanceof Error ? error.message : 'Please try again.',
              ),
            )
          }}
          panel={activePanel}
          products={products}
          user={null}
          wishlist={wishlist}
        />
      )}
      <div className="catalogCartStatus" aria-live="polite">
        {cart.reduce((count, line) => count + line.quantity, 0)
          ? `${cart.reduce((count, line) => count + line.quantity, 0)} items in your bag`
          : ''}
      </div>
    </StorePageLayout>
  )
}
