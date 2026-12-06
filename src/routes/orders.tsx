import { useEffect, useMemo, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import {
  IoCheckmarkCircleOutline,
  IoCubeOutline,
  IoLocationOutline,
  IoSearchOutline,
} from 'react-icons/io5'
import { StorePageLayout } from '../features/storefront/StorePageLayout'
import { apiRequest } from '../lib/api'
import type { ApiOrder } from '../lib/api'
import {
  getStoredAccountUser,
  hasStoredAccountUser,
  subscribeToAuthSession,
} from '../lib/authSession'
import '../App.css'

export const Route = createFileRoute('/orders')({
  validateSearch: (search: Record<string, unknown>) => ({
    order: typeof search.order === 'string' ? search.order : '',
  }),
  component: OrdersPage,
})

function OrdersPage() {
  const { order: confirmationOrder } = Route.useSearch()
  const [lookup, setLookup] = useState(confirmationOrder)
  const [orders, setOrders] = useState<ApiOrder[]>([])
  const [isLoading, setIsLoading] = useState(hasStoredAccountUser())
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let active = true
    const loadOrders = () => {
      if (!hasStoredAccountUser()) {
        setIsLoading(false)
        setOrders([])
        return
      }

      setIsLoading(true)
      setLoadError('')
      apiRequest<{ orders: ApiOrder[] }>('/orders')
        .then(({ orders: savedOrders }) => {
          if (active) setOrders(savedOrders)
        })
        .catch((error: unknown) => {
          if (active) {
            setLoadError(
              error instanceof Error
                ? error.message
                : 'Orders could not be loaded.',
            )
          }
        })
        .finally(() => {
          if (active) setIsLoading(false)
        })
    }

    const unsubscribe = subscribeToAuthSession(loadOrders)
    if (getStoredAccountUser()) loadOrders()
    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  const selectedOrder = useMemo(
    () =>
      orders.find(
        (order) => order.id.toLowerCase() === lookup.trim().toLowerCase(),
      ),
    [lookup, orders],
  )

  return (
    <StorePageLayout active="orders" title="Order tracking">
      <section className="ordersHero">
        <div>
          <span className="pageEyebrow">Your PrimeCart account</span>
          <h1>
            Your orders,
            <br />
            all in one place.
          </h1>
          <p>
            Review orders placed with your account and their latest status.
          </p>
        </div>
        <div className="ordersHeroIcon">
          <IoLocationOutline />
        </div>
      </section>

      <section className="orderLookupCard">
        <div>
          <h2>Track an order</h2>
          <p>Enter an order number associated with your account.</p>
        </div>
        <form
          className="orderLookupForm"
          onSubmit={(event) => {
            event.preventDefault()
          }}
        >
          <IoSearchOutline />
          <input
            value={lookup}
            onChange={(event) => setLookup(event.target.value)}
            placeholder="Order number, e.g. TV-284917"
            aria-label="Order number"
          />
          <button type="submit">Track order</button>
        </form>
      </section>

      {selectedOrder ? (
        <article className="trackedOrderCard">
          <header className="trackedOrderHeader">
            <div>
              <span className="pageEyebrow">ORDER {selectedOrder.id}</span>
              <h2>{selectedOrder.status}</h2>
              <p>
                Placed {new Date(selectedOrder.date).toLocaleDateString()} ·{' '}
                {selectedOrder.items.map((item) => item.name).join(', ')}
              </p>
            </div>
          </header>
          <div className="trackingNote">
            <IoCheckmarkCircleOutline />
            <span>This is the latest order status recorded by PrimeCart.</span>
          </div>
        </article>
      ) : loadError ? (
        <div className="trackingEmpty">
          <IoSearchOutline />
          <h2>Orders could not be loaded</h2>
          <p>{loadError}</p>
        </div>
      ) : lookup.trim() && !isLoading ? (
        <div className="trackingEmpty">
          <IoSearchOutline />
          <h2>We couldn’t find that order</h2>
          <p>Double-check the order number and try again.</p>
        </div>
      ) : null}

      <section className="recentOrders">
        <div className="catalogTitleRow">
          <div>
            <span className="pageEyebrow">Your shopping history</span>
            <h2>Recent orders</h2>
            <p>Orders placed with your PrimeCart account.</p>
          </div>
          <Link
            className="textArrowLink"
            to="/shop"
            search={{ collection: 'all', category: '', query: '', panel: '' }}
          >
            Keep shopping →
          </Link>
        </div>
        <div className="recentOrderList">
          {orders.map((order) => (
            <button
              type="button"
              className="recentOrderRow"
              key={order.id}
              onClick={() => setLookup(order.id)}
            >
              <span className="orderThumbnail">
                <IoCubeOutline />
              </span>
              <span className="recentOrderMain">
                <strong>{order.id}</strong>
                <small>
                  {new Date(order.date).toLocaleDateString()} ·{' '}
                  {order.items.map((item) => item.name).join(', ')}
                </small>
              </span>
              <span className="orderStatus">
                {order.status}
              </span>
              <strong className="recentOrderTotal">
                ${order.total.toFixed(2)}
              </strong>
            </button>
          ))}
          {!isLoading && !orders.length && !loadError && (
            <div className="trackingEmpty">
              <IoCubeOutline />
              <h2>
                {hasStoredAccountUser()
                  ? 'No orders yet'
                  : 'Sign in to see your orders'}
              </h2>
              <p>
                {hasStoredAccountUser()
                  ? 'Your confirmed orders will appear here.'
                  : 'Your order history is saved to your PrimeCart account.'}
              </p>
              {!hasStoredAccountUser() && (
                <Link to="/login" className="textArrowLink">
                  Sign in
                </Link>
              )}
            </div>
          )}
        </div>
      </section>
    </StorePageLayout>
  )
}
