import { useEffect } from 'react'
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
import type { Product } from './mockData'
import type { StorePanel } from './StorefrontHeader'
import { StoreImage } from './StoreImage'
import type { MockUser } from '../../lib/mockAuth'

export type CartLine = {
  productId: number
  quantity: number
}

type StoreOverlayProps = {
  cart: CartLine[]
  onAddToCart: (product: Product) => void
  onChangeQuantity: (productId: number, change: number) => void
  onCheckout: () => void
  onClose: () => void
  onRemoveFromCart: (productId: number) => void
  onRemoveFromWishlist: (productId: number) => void
  panel: StorePanel
  products: Product[]
  user: MockUser | null
  wishlist: number[]
}

export function StoreOverlay({
  cart,
  onAddToCart,
  onChangeQuantity,
  onCheckout,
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
            <span className="sectionEyebrow">TrueVolt</span>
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
            onCheckout={onCheckout}
            onRemove={onRemoveFromCart}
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
  onCheckout: () => void
  onRemove: (productId: number) => void
  subtotal: number
}

function CartContents({
  items,
  onChangeQuantity,
  onCheckout,
  onRemove,
  subtotal,
}: CartContentsProps) {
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
        <p>
          {subtotal >= 50
            ? 'You qualify for free shipping.'
            : `Add $${Math.max(0, 50 - subtotal).toFixed(2)} more for free shipping.`}
        </p>
        <button
          type="button"
          className="checkoutButton"
          disabled={!items.length}
          onClick={onCheckout}
        >
          Place demo order <IoArrowForward />
        </button>
        <small>Demo checkout only. No payment details are collected.</small>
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
      <article className="notificationItem">
        <IoNotificationsOutline />
        <div>
          <strong>Welcome to TrueVolt</strong>
          <span>Explore our latest arrivals and customer favorites.</span>
        </div>
      </article>
      <article className="notificationItem">
        <IoHeart />
        <div>
          <strong>Member offer</strong>
          <span>Save your favorites and keep an eye on special offers.</span>
        </div>
      </article>
      <div className="mockNotice">
        These notifications are sample content for the demo storefront.
      </div>
    </div>
  )
}

function AccountContents({ user }: { user: MockUser | null }) {
  const orders = readDemoOrders()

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
        You are signed in to a local demo session. Your details stay in this
        browser.
      </div>
      <section className="orderHistory">
        <h3>Recent demo orders</h3>
        {orders.length ? (
          orders
            .slice()
            .reverse()
            .map((order) => (
              <div className="orderHistoryRow" key={order}>
                <span>{order}</span>
                <strong>Confirmed</strong>
              </div>
            ))
        ) : (
          <p>No orders yet. Your demo orders will appear here.</p>
        )}
      </section>
    </div>
  )
}

function readDemoOrders(): string[] {
  const savedOrders = window.localStorage.getItem('truevolt_mock_orders')
  if (!savedOrders) return []

  try {
    const orders: unknown = JSON.parse(savedOrders)
    return Array.isArray(orders)
      ? orders.filter((order): order is string => typeof order === 'string')
      : []
  } catch {
    return []
  }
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
