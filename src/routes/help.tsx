import { useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import {
  IoArrowForward,
  IoChatbubbleEllipsesOutline,
  IoChevronDown,
  IoCubeOutline,
  IoRefreshOutline,
  IoShieldCheckmarkOutline,
} from 'react-icons/io5'
import { StorePageLayout } from '../features/storefront/StorePageLayout'
import '../App.css'

export const Route = createFileRoute('/help')({
  component: HelpPage,
})

const faqs = [
  { question: 'When will my order arrive?', answer: 'Order records currently show the status saved by PrimeCart. Carrier tracking and delivery estimates are not available yet.' },
  { question: 'How do returns work?', answer: 'Returns are not yet supported through PrimeCart. Please do not assume an order is eligible for return based on the storefront.' },
  { question: 'Which payment methods are accepted?', answer: 'PrimeCart only accepts card payment through the use of Visa cards, America Express, Mastercard, American Express, UnionPay and Discover cards.' },
  { question: 'Can I change or cancel an order?', answer: 'Order changes and cancellations are not available through the current storefront.' },
]

function HelpPage() {
  const [openQuestion, setOpenQuestion] = useState(0)

  return (
    <StorePageLayout active="help" title="PrimeCart help center">
      <section className="helpHero">
        <div className="helpHeroIcon"><IoChatbubbleEllipsesOutline /></div>
        <span className="pageEyebrow">Real help, minus the runaround</span>
        <h1>How can we<br />make this easier?</h1>
        <p>Find quick answers about delivery, returns, and getting the most out of your order.</p>
        <Link
          to="/orders"
          search={{ order: '' }}
          className="helpTrackLink"
        >
          Track an order <IoArrowForward />
        </Link>
      </section>

      <section className="helpQuickLinks">
        <Link to="/orders" search={{ order: '' }}><IoCubeOutline /><span><strong>Orders</strong><small>Review the latest status saved to your account</small></span><IoArrowForward /></Link>
        <button type="button" onClick={() => setOpenQuestion(1)}><IoRefreshOutline /><span><strong>Returns &amp; refunds</strong><small>Learn how easy returns work</small></span><IoArrowForward /></button>
        <button type="button" onClick={() => setOpenQuestion(3)}><IoShieldCheckmarkOutline /><span><strong>Payments &amp; security</strong><small>Understand checkout and privacy</small></span><IoArrowForward /></button>
      </section>

      <section className="faqSection">
        <div className="faqIntro"><span className="pageEyebrow">Popular questions</span><h2>Answers, right here.</h2><p>Can’t find what you need? Send us a note and we’ll point you in the right direction.</p></div>
        <div className="faqList">
          {faqs.map((faq, index) => (
            <article className={`faqItem ${openQuestion === index ? 'open' : ''}`} key={faq.question}>
              <button type="button" onClick={() => setOpenQuestion(openQuestion === index ? -1 : index)} aria-expanded={openQuestion === index}>
                <span>{faq.question}</span><IoChevronDown />
              </button>
              {openQuestion === index && <p>{faq.answer}</p>}
            </article>
          ))}
        </div>
      </section>

      <section className="helpContact">
        <div><a className="pageEyebrow" href="mailto:support@primecart.com">Need more help?</a><h2>Support contact is not available yet.</h2><p>This storefront does not currently submit support requests. Your account order history remains available on the orders page.</p></div>
        <Link
          to="/orders"
          search={{ order: '' }}
          className="helpTrackLink"
        >
          Review orders <IoArrowForward />
        </Link>
      </section>
    </StorePageLayout>
  )
}
