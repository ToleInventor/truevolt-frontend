import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import {
  IoArrowBack,
  IoArrowForward,
  IoBagHandleOutline,
  IoCheckmarkCircleOutline,
  IoFlashOutline,
  IoGridOutline,
  IoHeartOutline,
  IoPersonOutline,
  IoPauseOutline,
  IoPlayOutline,
  IoPricetagOutline,
  IoRefreshOutline,
  IoShieldCheckmark,
  IoPaperPlane,
} from 'react-icons/io5'
import type { Product, StoreCategory, StoreCollection } from './mockData'
import { ProductCard } from './ProductCard'
import { StoreImage } from './StoreImage'

type HeroCarouselProps = {
  products: Product[]
  onShop: (product: Product) => void
}

export function HeroCarousel({ products, onShop }: HeroCarouselProps) {
  const featured = products.slice(0, 4)
  const [activeSlide, setActiveSlide] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [isPlaying, setIsPlaying] = useState(true)

  useEffect(() => {
    if (!isPlaying || isPaused || featured.length < 2) return

    const interval = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % featured.length)
    }, 4500)

    return () => window.clearInterval(interval)
  }, [featured.length, isPaused, isPlaying])

  const changeSlide = (direction: -1 | 1) => {
    setActiveSlide(
      (current) => (current + direction + featured.length) % featured.length,
    )
  }

  if (featured.length === 0) return null

  return (
    <section
      className="heroCarousel"
      aria-roledescription="carousel"
      aria-label="Featured products"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsPaused(false)
        }
      }}
    >
      <div className="carouselTrack">
        {featured.map((product, index) => (
          <article
            className={`carouselSlide ${index === activeSlide ? 'active' : ''}`}
            key={product.id}
            aria-hidden={index !== activeSlide}
          >
            <div className="carouselImage">
              <StoreImage
                src={product.image}
                alt={product.name}
                loading={index === 0 ? 'eager' : 'lazy'}
              />
            </div>
            <div className="carouselDetails">
              <span className="carouselEyebrow">
                Featured item · {product.discount}
              </span>
              <h2>{product.name}</h2>
              <div className="carouselPrice">
                <strong>${product.price.toFixed(2)}</strong>
                <del>${product.oldPrice.toFixed(2)}</del>
              </div>
              <button
                type="button"
                className="carouselButton"
                onClick={() => onShop(product)}
              >
                Shop now <IoArrowForward />
              </button>
            </div>
          </article>
        ))}
      </div>

      <button
        className="carouselControl previous"
        type="button"
        onClick={() => changeSlide(-1)}
        aria-label="Previous slide"
      >
        <IoArrowBack />
      </button>
      <button
        className="carouselControl next"
        type="button"
        onClick={() => changeSlide(1)}
        aria-label="Next slide"
      >
        <IoArrowForward />
      </button>
      <button
        className="carouselPlayButton"
        type="button"
        onClick={() => setIsPlaying((playing) => !playing)}
        aria-label={isPlaying ? 'Pause carousel' : 'Play carousel'}
      >
        {isPlaying ? <IoPauseOutline /> : <IoPlayOutline />}
      </button>
      <div className="carouselDots">
        {featured.map((product, index) => (
          <button
            key={product.id}
            type="button"
            className={`carouselDot ${index === activeSlide ? 'active' : ''}`}
            onClick={() => setActiveSlide(index)}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  )
}

type StoreSidebarProps = {
  categories: StoreCategory[]
  isOpen: boolean
  onCategory: (category: string) => void
  onNavigateCollection: (collection: StoreCollection) => void
}

export function StoreSidebar({
  categories,
  isOpen,
  onCategory,
  onNavigateCollection,
}: StoreSidebarProps) {
  const collectionButtons: {
    label: string
    icon: ReactNode
    collection: StoreCollection
  }[] = [
    { label: 'Shop All', icon: <IoBagHandleOutline />, collection: 'all' },
    { label: 'Special Offers', icon: <IoFlashOutline />, collection: 'deals' },
    { label: 'My Wishlist', icon: <IoHeartOutline />, collection: 'wishlist' },
  ]

  return (
    <aside className={`sidebar ${isOpen ? 'sidebarOpen' : ''}`}>
      <div>
        <div className="sidebarHeading">Menu</div>
        <nav className="sidebarNav">
          {collectionButtons.map((item) => (
            <button
              type="button"
              className="sidebarLink"
              key={item.label}
              onClick={() => onNavigateCollection(item.collection)}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
          <button
            type="button"
            className="sidebarLink"
            onClick={() =>
              document
                .getElementById('categories')
                ?.scrollIntoView({ behavior: 'smooth' })
            }
          >
            <IoGridOutline />
            <span>Categories</span>
          </button>
        </nav>
      </div>

      <div>
        <div className="sidebarHeading categoryHeading">Categories</div>
        <nav className="sidebarNav">
          {categories.map((category) => (
            <button
              type="button"
              className="sidebarLink"
              key={category.name}
              onClick={() => onCategory(category.name)}
            >
              <StoreImage
                src={category.image}
                alt=""
                className="sidebarImage"
                loading="lazy"
              />
              <span>{category.name}</span>
            </button>
          ))}
        </nav>
      </div>

      <div className="sidebarPromo">
        <IoFlashOutline />
        <h3>Special Deals</h3>
        <p>Discover selected products at lower prices.</p>
        <button type="button" onClick={() => onNavigateCollection('deals')}>
          Explore deals <IoArrowForward />
        </button>
      </div>
    </aside>
  )
}

type CategorySectionProps = {
  categories: StoreCategory[]
  onCategory: (category: string) => void
  onShowAll: () => void
}

export function CategorySection({
  categories,
  onCategory,
  onShowAll,
}: CategorySectionProps) {
  return (
    <section className="contentSection" id="categories">
      <div className="sectionHeader">
        <div>
          <span className="sectionEyebrow">Explore our store</span>
          <h2>Shop by Category</h2>
          <p>Find exactly what you are looking for.</p>
        </div>
        <button type="button" className="viewAll" onClick={onShowAll}>
          View all <IoArrowForward />
        </button>
      </div>

      <div className="categoryGrid">
        {categories.map((category) => (
          <button
            type="button"
            className="categoryCard"
            key={category.name}
            onClick={() => onCategory(category.name)}
          >
            <div className="categoryImage">
              <StoreImage
                src={category.image}
                alt={category.name}
                loading="lazy"
              />
            </div>
            <h3>{category.name}</h3>
            <span>
              Explore <IoArrowForward />
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}

type ProductSectionProps = {
  products: Product[]
  title: string
  isWishlist: (product: Product) => boolean
  onAddToCart: (product: Product) => void
  onClearFilters: () => void
  onOpenProduct: (product: Product) => void
  onShowAll: () => void
  onToggleWishlist: (product: Product) => void
}

export function ProductSection({
  products,
  title,
  isWishlist,
  onAddToCart,
  onClearFilters,
  onOpenProduct,
  onShowAll,
  onToggleWishlist,
}: ProductSectionProps) {
  return (
    <section className="contentSection" id="products">
      <div className="sectionHeader">
        <div>
          <span className="sectionEyebrow">
            {products.length} products to explore
          </span>
          <h2>{title}</h2>
          <p>Popular finds, hand-picked for you.</p>
        </div>
        <button type="button" className="viewAll" onClick={onShowAll}>
          Shop all <IoArrowForward />
        </button>
      </div>

      {products.length ? (
        <div className="productGrid">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={isWishlist(product)}
              onAddToCart={onAddToCart}
              onToggleWishlist={onToggleWishlist}
              onOpenProduct={onOpenProduct}
            />
          ))}
        </div>
      ) : (
        <div className="emptyResults">
          <IoBagHandleOutline />
          <h3>No matching products yet</h3>
          <p>Try another search or browse the full collection.</p>
          <button
            type="button"
            className="authPrimaryButton"
            onClick={onClearFilters}
          >
            Browse all products
          </button>
        </div>
      )}
    </section>
  )
}

type StoreFooterProps = {
  onNavigateCollection: (collection: StoreCollection) => void
}

export function StoreFooter({ onNavigateCollection }: StoreFooterProps) {
  return (
    <>
      <section className="bottomPromo">
        <div>
          <span>Limited time offer</span>
          <h2>Great deals. Better shopping.</h2>
          <p>Explore selected products at prices you will love.</p>
          <button
            type="button"
            onClick={() => onNavigateCollection('deals')}
          >
            Discover deals <IoArrowForward />
          </button>
        </div>
        <IoFlashOutline className="promoVisual" />
      </section>

      <section className="footerAssurance">
        <div>
          <IoPaperPlane />
          <strong>Fast Delivery</strong>
          <span>Quick and reliable shipping</span>
        </div>
        <div>
          <IoShieldCheckmark />
          <strong>Secure Checkout</strong>
          <span>Your payments are protected</span>
        </div>
        <div>
          <IoRefreshOutline />
          <strong>Easy Returns</strong>
          <span>Hassle-free returns</span>
        </div>
        <div>
          <IoBagHandleOutline />
          <strong>Customer Support</strong>
          <span>We are here to help</span>
        </div>
      </section>

      <footer className="storeFooter">
        <span>© {new Date().getFullYear()} TrueVolt. Demo storefront.</span>
        <button
          type="button"
          onClick={() => onNavigateCollection('all')}
        >
          Continue shopping
        </button>
      </footer>
    </>
  )
}

export function AuthBanner({
  onLogin,
  onSignup,
}: {
  onLogin: () => void
  onSignup: () => void
}) {
  return (
    <section className="authBanner" aria-label="Create an account or sign in">
      <div className="authContent">
        <span className="authEyebrow">Welcome to TrueVolt</span>
        <h2>Create an account or sign in</h2>
        <p>
          Save your wishlist, track orders, check out faster and get access to
          member-only deals.
        </p>
        <div className="authActions">
          <button
            type="button"
            className="authPrimaryButton"
            onClick={onSignup}
          >
            Create account
          </button>
          <button
            type="button"
            className="authSecondaryButton"
            onClick={onLogin}
          >
            Sign in
          </button>
        </div>
        <small className="authNote">
          Demo experience · no real account or payment required.
        </small>
      </div>
      <div className="authVisual">
        <IoBagHandleOutline />
      </div>
    </section>
  )
}

export function MobileBottomNav({
  onNavigateCollection,
  onAccount,
  onOpenWishlist,
}: {
  onNavigateCollection: (collection: StoreCollection) => void
  onAccount: () => void
  onOpenWishlist: () => void
}) {
  return (
    <nav className="mobileBottomNav" aria-label="Mobile navigation">
      <button
        type="button"
        className="mobileTab active"
        onClick={() => onNavigateCollection('all')}
      >
        <IoBagHandleOutline />
        <span>Shop</span>
      </button>
      <button
        type="button"
        className="mobileTab"
        onClick={() =>
          document
            .getElementById('categories')
            ?.scrollIntoView({ behavior: 'smooth' })
        }
      >
        <IoGridOutline />
        <span>Categories</span>
      </button>
      <button
        type="button"
        className="mobileTab"
        onClick={() => onNavigateCollection('deals')}
      >
        <IoPricetagOutline />
        <span>Deals</span>
      </button>
      <button
        type="button"
        className="mobileTab"
        onClick={onOpenWishlist}
      >
        <IoHeartOutline />
        <span>Wishlist</span>
      </button>
      <button type="button" className="mobileTab" onClick={onAccount}>
        <IoPersonOutline />
        <span>Account</span>
      </button>
    </nav>
  )
}

export function CheckoutSuccess({
  orderNumber,
  onClose,
}: {
  orderNumber: string
  onClose: () => void
}) {
  return (
    <div className="checkoutSuccess" role="status">
      <IoCheckmarkCircleOutline />
      <div>
        <strong>Order {orderNumber} confirmed</strong>
        <span>Your demo order has been saved on this device.</span>
      </div>
      <button type="button" onClick={onClose}>
        Continue shopping
      </button>
    </div>
  )
}
