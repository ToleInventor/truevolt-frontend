import { useEffect, useState } from 'react'
import {
  IoAddOutline,
  IoArrowForward,
  IoClose,
  IoHeart,
  IoNotificationsOutline,
  IoPersonOutline,
  IoRemoveOutline,
  IoTrashOutline,
} from 'react-icons/io5'
import type { Product } from './catalogTypes'
import type { StorePanel } from './StorefrontHeader'
import { StoreImage } from './StoreImage'
import type { AccountUser } from '../../lib/authSession'
import { apiRequest } from '../../lib/api'
import type { ApiOrder } from '../../lib/api'
import { PayoutCardForm } from './PayoutCardForm'
import type { PayoutCardPayload } from './PayoutCardForm'
import { CheckoutForm } from './CheckoutForm'

export type CartLine = {
  productId: number
  quantity: number
}

type StoreOverlayProps = {
  cart: CartLine[]
  onAddToCart: (product: Product) => void
  onChangeQuantity: (productId: number, change: number) => void
  onClose: () => void
  onRemoveFromCart: (productId: number) => void
  onRemoveFromWishlist: (productId: number) => void
  panel: StorePanel
  products: Product[]
  user: AccountUser | null
  wishlist: number[]
}

export function StoreOverlay({
  cart,
  onAddToCart,
  onChangeQuantity,
  onClose,
  onRemoveFromCart,
  onRemoveFromWishlist,
  panel,
  products,
  user,
  wishlist,
}: StoreOverlayProps) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])

  const cartItems = cart.flatMap((line) => {
    const product = products.find((item) => item.id === line.productId)
    return product ? [{ product, quantity: line.quantity }] : []
  })
  const wishlistedProducts = wishlist.flatMap((id) => {
    const product = products.find((item) => item.id === id)
    return product ? [product] : []
  })
  const subtotal = cartItems.reduce(
    (total, line) => total + line.product.price * line.quantity,
    0,
  )
  const shipping = subtotal === 0 || subtotal >= 50 ? 0 : 5.99
  const title =
    panel === 'cart'
      ? 'Your shopping cart'
      : panel === 'wishlist'
        ? 'Your wishlist'
        : panel === 'notifications'
          ? 'Notifications'
          : 'Your account'

  return (
    <div className="storeOverlay" onMouseDown={onClose}>
      <section
        className="storeDrawer"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="storeDrawerHeader">
          <div>
            <span className="sectionEyebrow">PrimeCart</span>
            <h2>{title}</h2>
          </div>
          <button
            type="button"
            className="drawerClose"
            onClick={onClose}
            aria-label="Close panel"
          >
            <IoClose />
          </button>
        </header>

        {panel === 'cart' && (
          <CartContents
            items={cartItems}
            onChangeQuantity={onChangeQuantity}
            onRemove={onRemoveFromCart}
            shipping={shipping}
            subtotal={subtotal}
          />
        )}

        {panel === 'wishlist' && (
          <WishlistContents
            products={wishlistedProducts}
            onAddToCart={onAddToCart}
            onRemove={onRemoveFromWishlist}
          />
        )}

        {panel === 'notifications' && <NotificationsContents />}

        {panel === 'account' && <AccountContents user={user} />}
      </section>
    </div>
  )
}

type CartContentsProps = {
  items: { product: Product; quantity: number }[]
  onChangeQuantity: (productId: number, change: number) => void
  onRemove: (productId: number) => void
  shipping: number
  subtotal: number
}

function CartContents({
  items,
  onChangeQuantity,
  onRemove,
  shipping,
  subtotal,
}: CartContentsProps) {
  const [showCheckout, setShowCheckout] = useState(false)

  if (showCheckout) {
    return (
      <div className="storeDrawerBody checkoutDrawerBody">
        <CheckoutForm
          total={subtotal + shipping}
          onBack={() => setShowCheckout(false)}
        />
      </div>
    )
  }

  return (
    <>
      <div className="storeDrawerBody">
        {items.length ? (
          items.map(({ product, quantity }) => (
            <article className="drawerProduct" key={product.id}>
              <StoreImage src={product.image} alt={product.name} />
              <div className="drawerProductInfo">
                <strong>{product.name}</strong>
                <span>${product.price.toFixed(2)} each</span>
                <div className="quantityControl">
                  <button
                    type="button"
                    onClick={() => onChangeQuantity(product.id, -1)}
                    aria-label={`Decrease ${product.name} quantity`}
                  >
                    <IoRemoveOutline />
                  </button>
                  <span>{quantity}</span>
                  <button
                    type="button"
                    onClick={() => onChangeQuantity(product.id, 1)}
                    aria-label={`Increase ${product.name} quantity`}
                  >
                    <IoAddOutline />
                  </button>
                </div>
              </div>
              <div className="drawerProductEnd">
                <strong>${(product.price * quantity).toFixed(2)}</strong>
                <button
                  type="button"
                  className="textIconButton"
                  onClick={() => onRemove(product.id)}
                  aria-label={`Remove ${product.name} from cart`}
                >
                  <IoTrashOutline />
                </button>
              </div>
            </article>
          ))
        ) : (
          <EmptyState
            icon="cart"
            title="Your cart is empty"
            message="Add something you love and it will appear here."
          />
        )}
      </div>

      <div className="storeDrawerFooter">
        <div className="subtotalLine">
          <span>Subtotal</span>
          <strong>${subtotal.toFixed(2)}</strong>
        </div>
        <div className="subtotalLine">
          <span>Shipping</span>
          <strong>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</strong>
        </div>
        <div className="subtotalLine">
          <span>Total</span>
          <strong>${(subtotal + shipping).toFixed(2)}</strong>
        </div>
        <p>
          {subtotal >= 50
            ? 'You qualify for free shipping.'
            : `Add $${Math.max(0, 50 - subtotal).toFixed(2)} more for free shipping.`}
        </p>
        <button
          type="button"
          className="checkoutButton"
          disabled={!items.length}
          onClick={() => setShowCheckout(true)}
        >
          Continue to checkout <IoArrowForward />
        </button>
      </div>
    </>
  )
}

function WishlistContents({
  products,
  onAddToCart,
  onRemove,
}: {
  products: Product[]
  onAddToCart: (product: Product) => void
  onRemove: (productId: number) => void
}) {
  return (
    <div className="storeDrawerBody">
      {products.length ? (
        products.map((product) => (
          <article className="drawerProduct" key={product.id}>
            <StoreImage src={product.image} alt={product.name} />
            <div className="drawerProductInfo">
              <strong>{product.name}</strong>
              <span>
                {product.category} · ${product.price.toFixed(2)}
              </span>
              <button
                type="button"
                className="drawerAction"
                onClick={() => onAddToCart(product)}
              >
                Add to cart
              </button>
              <button
                type="button"
                className="drawerAction"
                onClick={() => onRemove(product.id)}
              >
                Remove from wishlist
              </button>
            </div>
          </article>
        ))
      ) : (
        <EmptyState
          icon="wishlist"
          title="Your wishlist is empty"
          message="Tap the heart on a product to save it for later."
        />
      )}
    </div>
  )
}

function NotificationsContents() {
  return (
    <div className="storeDrawerBody">
      <div className="drawerEmpty">
        <IoNotificationsOutline />
        <strong>No updates yet</strong>
        <span>PrimeCart account updates will appear here when available.</span>
      </div>
    </div>
  )
}

function AccountContents({ user }: { user: AccountUser | null }) {
  const [orders, setOrders] = useState<ApiOrder[]>([])
  const [error, setError] = useState('')
  const [showPayoutForm, setShowPayoutForm] = useState(false)

  useEffect(() => {
    let active = true
    apiRequest<{ orders: ApiOrder[] }>('/orders')
      .then(({ orders: savedOrders }) => {
        if (active) setOrders(savedOrders)
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : 'Order history could not be loaded.',
          )
        }
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="storeDrawerBody">
      <div className="accountSummary">
        <span className="accountAvatar">
          <IoPersonOutline />
        </span>
        <div>
          <strong>{user?.name}</strong>
          <span>{user?.email}</span>
        </div>
      </div>
      <div className="accountDemoNote">
        Your account, saved items, and order history are stored by PrimeCart.
      </div>
      <section className="accountPayout">
        <div>
          <h3>Payout destination</h3>
          <p>Only US-issued debit cards are supported.</p>
        </div>
        <button
          type="button"
          className="payoutSubmitButton"
          onClick={() => setShowPayoutForm((visible) => !visible)}
        >
          {showPayoutForm ? 'Close card form' : 'Add a debit card'}
        </button>
        {showPayoutForm && (
          <PayoutCardForm
            tokenizePayoutCard={async (_payload: PayoutCardPayload) => {
              window.alert('PayOut not yet implemented!')
            }}
          />
        )}
        <button
          type="button"
          className="payoutUnavailableButton"
          onClick={() => window.alert('PayOut not yet implemented!')}
        >
          Request payout
        </button>
      </section>
      <section className="orderHistory">
        <h3>Recent orders</h3>
        {orders.length ? (
          orders.map((order) => (
            <div className="orderHistoryRow" key={order.id}>
              <span>{order.id}</span>
              <strong>{order.status}</strong>
            </div>
          ))
        ) : (
          <p>
            {error || 'No orders yet. Your confirmed orders will appear here.'}
          </p>
        )}
      </section>
    </div>
  )
}

function EmptyState({
  icon,
  title,
  message,
}: {
  icon: 'cart' | 'wishlist'
  title: string
  message: string
}) {
  return (
    <div className="drawerEmpty">
      {icon === 'cart' ? <IoArrowForward /> : <IoHeart />}
      <strong>{title}</strong>
      <span>{message}</span>
    </div>
  )
}

type ProductDetailsModalProps = {
  product: Product
  isWishlisted: boolean
  onAddToCart: (product: Product) => void
  onClose: () => void
  onToggleWishlist: (product: Product) => void
}

export function ProductDetailsModal({
  product,
  isWishlisted,
  onAddToCart,
  onClose,
  onToggleWishlist,
}: ProductDetailsModalProps) {
  return (
    <div className="storeOverlay productModalOverlay" onMouseDown={onClose}>
      <section
        className="productModal"
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="drawerClose modalClose"
          onClick={onClose}
          aria-label="Close product details"
        >
          <IoClose />
        </button>
        <StoreImage src={product.image} alt={product.name} />
        <div className="productModalDetails">
          <span className="productCategory">
            {product.category} · {product.stock} in stock
          </span>
          <h2>{product.name}</h2>
          <div className="productRating">
            <strong>★ {product.rating}</strong>
            <span>({product.reviews} verified reviews)</span>
          </div>
          <div className="productPrice">
            <strong>${product.price.toFixed(2)}</strong>
            <del>${product.oldPrice.toFixed(2)}</del>
          </div>
          <p>{product.description}</p>
          <div className="productModalActions">
            <button
              type="button"
              className="checkoutButton"
              onClick={() => {
                onAddToCart(product)
                onClose()
              }}
            >
              Add to cart <IoArrowForward />
            </button>
            <button
              type="button"
              className="modalWishlistButton"
              onClick={() => onToggleWishlist(product)}
            >
              {isWishlisted ? '♥ Saved to wishlist' : '♡ Add to wishlist'}
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
