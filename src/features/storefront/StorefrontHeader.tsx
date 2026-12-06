import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  IoCartOutline,
  IoClose,
  IoHeartOutline,
  IoMenu,
  IoNotificationsOutline,
  IoPersonOutline,
  IoRefreshOutline,
  IoSearch,
  IoShieldCheckmark,
  IoPaperPlane,
} from 'react-icons/io5'
import US from 'country-flag-icons/react/3x2/US'
import type { StoreCollection } from './catalogTypes'

export type StorePanel = 'cart' | 'wishlist' | 'notifications' | 'account'

type StorefrontHeaderProps = {
  cartCount: number
  isLoggedIn: boolean
  wishlistCount: number
  onAccount: () => void
  onLogout: () => void
  onNavigateCollection: (collection: StoreCollection) => void
  onNavigatePage: (page: '/deals' | '/orders' | '/help') => void
  onOpenPanel: (panel: StorePanel) => void
  onSearch: (query: string) => void
  onToggleMenu: () => void
}

const navigation: {
  label: string
  collection?: StoreCollection
  targetId?: string
  page?: '/deals' | '/orders' | '/help'
}[] = [
  { label: 'New In', collection: 'new' },
  { label: 'Categories', targetId: 'categories' },
  { label: 'Deals', page: '/deals' },
  { label: 'Best Sellers', collection: 'bestsellers' },
  { label: 'Trending', collection: 'trending' },
  { label: 'Gift Ideas', collection: 'gifts' },
  { label: 'Track Order', page: '/orders' },
  { label: 'Help', page: '/help' },
]

export function StorefrontHeader({
  cartCount,
  isLoggedIn,
  wishlistCount,
  onAccount,
  onLogout,
  onNavigateCollection,
  onNavigatePage,
  onOpenPanel,
  onSearch,
  onToggleMenu,
}: StorefrontHeaderProps) {
  const [query, setQuery] = useState('')

  const navigateCollection = (collection: StoreCollection) => {
    setQuery('')
    onNavigateCollection(collection)
  }

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSearch(query.trim())
  }

  return (
    <>
      <div className="assuranceBar">
        <div className="assuranceItem">
          <IoPaperPlane />
          <span>Free shipping over $50</span>
        </div>
        <div className="assuranceItem">
          <IoShieldCheckmark />
          <span>Secure payments</span>
        </div>
        <div className="assuranceItem">
          <IoRefreshOutline />
          <span>Easy returns</span>
        </div>
        <div className="assuranceItem">
          <IoShieldCheckmark />
          <span>Quality guaranteed</span>
        </div>
      </div>

      <header className="header">
        <div className="headerTop">
          <div className="headerTopLeft">
            <div className="headerFeature">
              <IoPaperPlane className="headerIcon" />
              <span>Free shipping on orders over $50</span>
            </div>
            <div className="headerFeature">
              <IoShieldCheckmark className="headerIcon" />
              <span>Secure payments</span>
            </div>
            <div className="headerFeature">
              <IoRefreshOutline className="headerIcon" />
              <span>Easy returns &amp; refunds</span>
            </div>
          </div>
          <div className="headerCurrency">
            <US title="United States" className="flag" />
            <span>USD</span>
          </div>
        </div>

        <div className="headerBottom">
          <div className="headerLogo">
            <button
              className="mobileMenuButton"
              type="button"
              onClick={onToggleMenu}
              aria-label="Toggle menu"
            >
              <IoMenu />
            </button>
            <button
              type="button"
              className="logoText"
              onClick={() => navigateCollection('all')}
            >
              Prime<span>Cart.</span>
            </button>
          </div>

          <form className="headerSearch" role="search" onSubmit={submitSearch}>
            <input
              type="search"
              aria-label="Search products"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search products, categories..."
            />
            {query && (
              <button
                type="button"
                className="searchClear"
                onClick={() => {
                  setQuery('')
                  onSearch('')
                }}
                aria-label="Clear search"
              >
                <IoClose />
              </button>
            )}
            <button type="submit" aria-label="Search">
              <IoSearch />
            </button>
          </form>

          <div className="headerActions">
            <button
              className="headerAction"
              type="button"
              aria-label="Account"
              onClick={onAccount}
            >
              <IoPersonOutline />
              <span>Account</span>
            </button>
            <button
              className="headerAction"
              type="button"
              aria-label="Wishlist"
              onClick={() => onOpenPanel('wishlist')}
            >
              <IoHeartOutline />
              <span>Wishlist</span>
              <small className="notificationBadge">{wishlistCount}</small>
            </button>
            <button
              className="headerAction"
              type="button"
              aria-label="Notifications"
              onClick={() => onOpenPanel('notifications')}
            >
              <IoNotificationsOutline />
              <span>Notifications</span>
              <small className="notificationBadge">2</small>
            </button>
            <button
              className="headerAction"
              type="button"
              aria-label="Cart"
              onClick={() => onOpenPanel('cart')}
            >
              <IoCartOutline />
              <span>Cart</span>
              <small className="cartBadge">{cartCount}</small>
            </button>
            {isLoggedIn && (
              <button
                className="logoutButton"
                type="button"
                onClick={onLogout}
              >
                Sign out
              </button>
            )}
          </div>
        </div>

        <nav className="categoryNav" aria-label="Shop collections">
          {navigation.map((item) => (
            <button
              type="button"
              key={item.label}
              onClick={() => {
                if (item.targetId) {
                  document
                    .getElementById(item.targetId)
                    ?.scrollIntoView({ behavior: 'smooth' })
                } else if (item.page) {
                  onNavigatePage(item.page)
                } else if (item.collection) {
                  navigateCollection(item.collection)
                }
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>
    </>
  )
}
