import { useEffect, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import {
  IoBagHandleOutline,
  IoChevronDown,
  IoFlashOutline,
  IoHeartOutline,
  IoHelpCircleOutline,
  IoHomeOutline,
  IoNotificationsOutline,
  IoPersonCircleOutline,
  IoSearchOutline,
  IoTicketOutline,
} from 'react-icons/io5'
import {
  endAuthSession,
  getStoredAccountUser,
  subscribeToAuthSession,
} from '../../lib/authSession'
import {
  announceStoreUpdate,
  loadCart,
  subscribeToStore,
} from '../../lib/storeApi'
import { toastInfo } from '../../lib/toast'

const navigation: {
  label: string
  to: '/' | '/shop' | '/deals' | '/orders' | '/help'
  icon: ReactNode
}[] = [
  { label: 'Home', to: '/', icon: <IoHomeOutline /> },
  { label: 'Shop', to: '/shop', icon: <IoBagHandleOutline /> },
  { label: 'Deals', to: '/deals', icon: <IoFlashOutline /> },
  { label: 'Orders', to: '/orders', icon: <IoTicketOutline /> },
  { label: 'Help', to: '/help', icon: <IoHelpCircleOutline /> },
]

export function StorePageLayout({
  children,
  active,
  title,
  onAccount,
  onNotifications,
  onSignOut,
}: {
  children: ReactNode
  active: 'home' | 'shop' | 'deals' | 'orders' | 'help'
  title: string
  onAccount?: () => void
  onNotifications?: () => void
  onSignOut?: () => void
}) {
  const navigate = useNavigate()
  const [cartCount, setCartCount] = useState(0)
  const [search, setSearch] = useState('')
  const [user, setUser] = useState(() => getStoredAccountUser())

  useEffect(() =>
    subscribeToAuthSession(() => setUser(getStoredAccountUser())),
  [])

  useEffect(() => {
    let isMounted = true
    const updateCart = () =>
      loadCart()
        .then((cart) => {
          if (isMounted) {
            setCartCount(cart.reduce((count, line) => count + line.quantity, 0))
          }
        })
        .catch((error: unknown) =>
          toastInfo(
            'Cart count could not be loaded',
            error instanceof Error ? error.message : 'Please refresh and try again.',
          ),
        )
    void updateCart()
    const unsubscribe = subscribeToStore(() => void updateCart())
    return () => {
      isMounted = false
      unsubscribe()
    }
  }, [])

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const query = search.trim()
    void navigate({
      to: '/shop',
      search: { collection: 'all', category: '', query, panel: '' },
    })
  }

  const signOut = () => {
    if (onSignOut) {
      onSignOut()
    } else {
      endAuthSession()
    }
    setUser(null)
    announceStoreUpdate()
  }

  return (
    <div className="storeSite" data-section={active}>
      <header className="siteHeader">
        <div className="siteHeaderTop">
          <div className="siteHeaderInner">
            <Link to="/" className="siteBrand" aria-label="PrimeCart home">
              Prime<span>Cart.</span>
            </Link>

            <form className="siteSearch" role="search" onSubmit={submitSearch}>
              <IoSearchOutline />
              <input
                type="search"
                placeholder="Search products, brands, and more"
                aria-label="Search the catalog"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <button type="submit">Search</button>
            </form>

            <div className="siteHeaderActions">
              {onAccount ? (
                <button
                  type="button"
                  className="siteAccountLink"
                  aria-label={user ? 'My account' : 'Sign in'}
                  onClick={onAccount}
                >
                  <IoPersonCircleOutline />
                  <span>{user ? user.name.split(' ')[0] : 'Sign in'}</span>
                </button>
              ) : (
                <Link
                  to={user ? '/orders' : '/login'}
                  className="siteAccountLink"
                  aria-label={user ? 'My account' : 'Sign in'}
                >
                  <IoPersonCircleOutline />
                  <span>{user ? user.name.split(' ')[0] : 'Sign in'}</span>
                </Link>
              )}
              {user && (
                <button className="siteSignOut" type="button" onClick={signOut}>
                  Sign out
                </button>
              )}
              <Link
                to="/shop"
                search={{
                  collection: 'wishlist',
                  category: '',
                  query: '',
                  panel: 'wishlist',
                }}
                className="siteWishlistLink"
                aria-label="Open wishlist"
              >
                <IoHeartOutline />
                <span>Saved</span>
              </Link>
              {onNotifications && (
                <button
                  type="button"
                  className="siteWishlistLink siteNotificationsLink"
                  aria-label="Notifications"
                  onClick={onNotifications}
                >
                  <IoNotificationsOutline />
                  <span>Updates</span>
                </button>
              )}
              <Link
                to="/shop"
                search={{
                  collection: 'all',
                  category: '',
                  query: '',
                  panel: 'cart',
                }}
                className="siteCartLink"
                aria-label={`Open cart, ${cartCount} items`}
              >
                <IoBagHandleOutline />
                <span>Cart</span>
                <b>{cartCount}</b>
              </Link>
            </div>
          </div>
        </div>

        <nav className="siteNav" aria-label="Main navigation">
          <div className="siteNavInner">
            {navigation.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                activeProps={{ className: 'siteNavLink isActive' }}
                inactiveProps={{ className: 'siteNavLink' }}
              >
                {item.icon}
                {item.label}
              </Link>
            ))}
            <button
              type="button"
              className="navCollectionLink"
              onClick={() =>
                void navigate({
                  to: '/shop',
                  search: {
                    collection: 'new',
                    category: '',
                    query: '',
                    panel: '',
                  },
                })
              }
            >
              New arrivals <IoChevronDown />
            </button>
          </div>
        </nav>
      </header>

      <main className="siteMain" aria-label={title}>
        {children}
      </main>

      <footer className="siteFooter">
        <div className="siteFooterMain">
          <div className="siteFooterBrand">
            <Link to="/" className="siteBrand">
              Prime<span>Cart.</span>
            </Link>
            <p>Everyday upgrades, thoughtfully chosen.</p>
            <span className="demoLabel">Secure Payment processing.</span>
          </div>
          <div className="siteFooterLinks">
            <strong>Discover</strong>
            <Link
              to="/shop"
              search={{ collection: 'all', category: '', query: '', panel: '' }}
            >
              All products
            </Link>
            <Link to="/deals">Current offers</Link>
            <Link to="/orders" search={{ order: '' }}>
              Track an order
            </Link>
          </div>
          <div className="siteFooterLinks">
            <strong>Here to help</strong>
            <Link to="/help">Help center</Link>
            <Link to="/help">Shipping &amp; returns</Link>
            <Link to="/help">Contact support</Link>
          </div>

        </div>
        <div className="siteFooterBottom">
          <span>© {new Date().getFullYear()} PrimeCart.</span>
          <span>Secure checkout · Easy returns · Friendly support</span>
        </div>
      </footer>

      <nav className="siteMobileNav" aria-label="Mobile navigation">
        {navigation.slice(0, 4).map((item) => (
          <Link
            key={item.label}
            to={item.to}
            activeProps={{ className: 'siteMobileLink isActive' }}
            inactiveProps={{ className: 'siteMobileLink' }}
          >
            {item.icon}
            <span>{item.label}</span>
          </Link>
        ))}
        <Link
          to="/shop"
          search={{
            collection: 'all',
            category: '',
            query: '',
            panel: 'cart',
          }}
          className="siteMobileLink"
        >
          <IoBagHandleOutline />
          <span>Cart ({cartCount})</span>
        </Link>
      </nav>
    </div>
  )
}
