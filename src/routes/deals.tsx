import { createFileRoute, Link } from '@tanstack/react-router'
import { IoArrowForward, IoFlashOutline } from 'react-icons/io5'
import { StorePageLayout } from '../features/storefront/StorePageLayout'
import { StoreProductGrid } from '../features/storefront/StoreProductGrid'
import { useProductCatalog } from '../lib/useProductCatalog'
import '../App.css'

export const Route = createFileRoute('/deals')({
  component: DealsPage,
})

function DealsPage() {
  const products = useProductCatalog()
  const deals = products
    .filter((product) => product.collections.includes('deals'))
    .sort(
      (left, right) =>
        (right.oldPrice - right.price) / right.oldPrice -
        (left.oldPrice - left.price) / left.oldPrice,
    )

  return (
    <StorePageLayout active="deals" title="PrimeCart offers">
      <section className="dealsHero">
        <div className="dealsHeroContent">
          <span className="pageEyebrow"><IoFlashOutline /> Store offers</span>
          <h1>Products marked<br />for a deal.</h1>
          <p>Offers are based on current product prices and collections managed by the PrimeCart team.</p>
        </div>
        <div className="dealsHeroArt">
          <div className="dealBubble"><IoFlashOutline /><span>PRIMECART</span><strong>Offers</strong><small>from the product catalog</small></div>
          <span className="dealSpark sparkOne">✳</span>
          <span className="dealSpark sparkTwo">✦</span>
        </div>
      </section>

      <section className="dealsContent">
        <div className="catalogTitleRow">
          <Link
            className="textArrowLink"
            to="/shop"
            search={{ collection: 'all', category: '', query: '', panel: '' }}
          >
            Browse everything <IoArrowForward />
          </Link>
        </div>
        <StoreProductGrid products={deals} />
      </section>
    </StorePageLayout>
  )
}
