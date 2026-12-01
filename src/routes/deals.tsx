import { createFileRoute, Link } from '@tanstack/react-router'
import { IoArrowForward, IoFlashOutline, IoGiftOutline } from 'react-icons/io5'
import { StorePageLayout } from '../features/storefront/StorePageLayout'
import { StoreProductGrid } from '../features/storefront/StoreProductGrid'
import { products } from '../features/storefront/mockData'
import { toastSuccess } from '../lib/toast'
import '../App.css'

export const Route = createFileRoute('/deals')({
  component: DealsPage,
})

function DealsPage() {
  const deals = products
    .filter((product) => product.collections.includes('deals'))
    .sort(
      (left, right) =>
        (right.oldPrice - right.price) / right.oldPrice -
        (left.oldPrice - left.price) / left.oldPrice,
    )

  const copyOffer = async () => {
    try {
      await navigator.clipboard.writeText('VOLT10')
      toastSuccess('Offer code copied', 'VOLT10 is ready to use at checkout.')
    } catch {
      toastSuccess('Your offer code', 'Use VOLT10 at demo checkout.')
    }
  }

  return (
    <StorePageLayout active="deals" title="TrueVolt offers">
      <section className="dealsHero">
        <div className="dealsHeroContent">
          <span className="pageEyebrow"><IoFlashOutline /> A little more for less</span>
          <h1>Good finds.<br />Better prices.</h1>
          <p>Limited-time prices on the products people come back for.</p>
          <button type="button" className="offerCode" onClick={copyOffer}>
            <span>DEMO OFFER</span><strong>VOLT10</strong><small>Tap to copy</small>
          </button>
        </div>
        <div className="dealsHeroArt">
          <div className="dealBubble"><IoGiftOutline /><span>EXTRA</span><strong>10%</strong><small>on your next order</small></div>
          <span className="dealSpark sparkOne">✳</span>
          <span className="dealSpark sparkTwo">✦</span>
        </div>
      </section>

      <section className="dealsContent">
        <div className="catalogTitleRow">
          <div><span className="pageEyebrow">Curated markdowns</span><h2>Offers worth opening</h2><p>Real prices for this demo collection, no checkout surprises.</p></div>
          <Link className="textArrowLink" to="/shop">Browse everything <IoArrowForward /></Link>
        </div>
        <StoreProductGrid products={deals} />
      </section>

      <section className="dealPromise">
        <span><IoFlashOutline /></span>
        <div><strong>Clear prices, no fine print.</strong><p>Sale prices are shown on every product. Demo orders never collect payment information.</p></div>
        <Link to="/help">Offer details <IoArrowForward /></Link>
      </section>
    </StorePageLayout>
  )
}
