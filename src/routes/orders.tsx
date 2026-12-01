import { useMemo, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import {
  IoCheckmarkCircleOutline,
  IoCubeOutline,
  IoLocationOutline,
  IoSearchOutline,
  IoTimeOutline,
} from 'react-icons/io5'
import { StorePageLayout } from '../features/storefront/StorePageLayout'
import { readMockOrders } from '../lib/mockStore'
import '../App.css'

export const Route = createFileRoute('/orders')({
  validateSearch: (search: Record<string, unknown>) => ({
    order: typeof search.order === 'string' ? search.order : '',
  }),
  component: OrdersPage,
})

const sampleOrders = [
  { id: 'TV-284917', date: 'Nov 24, 2026', status: 'Out for delivery', progress: 82, items: 'Studio Bluetooth Speaker, Essential Casual T-Shirt', total: '$79.98', eta: 'Today, by 8 PM' },
  { id: 'TV-193604', date: 'Nov 18, 2026', status: 'Delivered', progress: 100, items: 'Classic Everyday Watch', total: '$64.99', eta: 'Delivered Nov 21' },
]

const steps = [
  { label: 'Order placed', icon: <IoCheckmarkCircleOutline /> },
  { label: 'Packed with care', icon: <IoCubeOutline /> },
  { label: 'On its way', icon: <IoLocationOutline /> },
  { label: 'Delivered', icon: <IoCheckmarkCircleOutline /> },
]

function OrdersPage() {
  const { order: confirmationOrder } = Route.useSearch()
  const [lookup, setLookup] = useState(confirmationOrder)
  const localOrders = useMemo(() => readMockOrders(), [])
  const localRecords = localOrders.map((id) => ({
    id,
    date: 'Just now',
    status: 'Order confirmed',
    progress: 8,
    items: 'Your TrueVolt demo order',
    total: 'See demo checkout',
    eta: 'Preparing your order',
  }))
  const allOrders = [...localRecords, ...sampleOrders]
  const selectedOrder = allOrders.find(
    (order) => order.id.toLowerCase() === lookup.trim().toLowerCase(),
  )

  return (
    <StorePageLayout active="orders" title="Order tracking">
      <section className="ordersHero">
        <div>
          <span className="pageEyebrow">The good stuff is on its way</span>
          <h1>Order tracking,<br />without the guesswork.</h1>
          <p>Enter your order number to see the latest update, delivery estimate, and what happens next.</p>
        </div>
        <div className="ordersHeroIcon"><IoLocationOutline /></div>
      </section>

      <section className="orderLookupCard">
        <div>
          <h2>Track an order</h2>
          <p>Try <strong>TV-284917</strong> to preview a live-style delivery.</p>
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
            <div><span className="pageEyebrow">ORDER {selectedOrder.id}</span><h2>{selectedOrder.status}</h2><p>Placed {selectedOrder.date} · {selectedOrder.items}</p></div>
            <div className="deliveryEstimate"><IoTimeOutline /><span>Estimated delivery<strong>{selectedOrder.eta}</strong></span></div>
          </header>
          <div className="deliveryProgress" aria-label={`${selectedOrder.progress}% complete`}><span style={{ width: `${selectedOrder.progress}%` }} /></div>
          <div className="deliverySteps">
            {steps.map((step, index) => {
              const isComplete = index < Math.ceil(selectedOrder.progress / 25)
              return <div className={isComplete ? 'complete' : ''} key={step.label}>{step.icon}<span>{step.label}</span></div>
            })}
          </div>
          <div className="trackingNote"><IoLocationOutline /><span>Tracking updates are simulated for this frontend demo.</span></div>
        </article>
      ) : lookup.trim() ? (
        <div className="trackingEmpty"><IoSearchOutline /><h2>We couldn’t find that order</h2><p>Double-check the number, or try our sample order TV-284917.</p></div>
      ) : null}

      <section className="recentOrders">
        <div className="catalogTitleRow"><div><span className="pageEyebrow">A little shopping history</span><h2>Recent orders</h2><p>Demo orders and sample tracking to explore.</p></div><Link className="textArrowLink" to="/shop">Keep shopping →</Link></div>
        <div className="recentOrderList">
          {allOrders.map((order) => (
            <button type="button" className="recentOrderRow" key={order.id} onClick={() => setLookup(order.id)}>
              <span className="orderThumbnail"><IoCubeOutline /></span>
              <span className="recentOrderMain"><strong>{order.id}</strong><small>{order.date} · {order.items}</small></span>
              <span className={`orderStatus ${order.progress === 100 ? 'delivered' : ''}`}>{order.status}</span>
              <strong className="recentOrderTotal">{order.total}</strong>
            </button>
          ))}
        </div>
      </section>
    </StorePageLayout>
  )
}
