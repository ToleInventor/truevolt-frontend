import { useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import {
  IoArrowForward,
  IoChatbubbleEllipsesOutline,
  IoChevronDown,
  IoPaperPlaneOutline,
  IoRefreshOutline,
  IoShieldCheckmarkOutline,
} from 'react-icons/io5'
import { StorePageLayout } from '../features/storefront/StorePageLayout'
import { toastSuccess } from '../lib/toast'
import '../App.css'

export const Route = createFileRoute('/help')({
  component: HelpPage,
})

const faqs = [
  { question: 'When will my order arrive?', answer: 'Most orders are prepared within one business day and delivered in 2–5 business days. You can use the order number in your confirmation to check the latest tracking update.' },
  { question: 'How do returns work?', answer: 'Eligible items can be returned within 30 days of delivery, unused and in their original packaging. Start by contacting support with your order number so we can help with the next steps.' },
  { question: 'How much is shipping?', answer: 'Standard shipping is free on orders over $50. Orders below that threshold show their shipping cost before checkout.' },
  { question: 'Which payment methods are accepted?', answer: 'A real store would list its supported cards and payment options here. This TrueVolt frontend demo does not collect or process payment details.' },
  { question: 'Can I change or cancel an order?', answer: 'Reach out as soon as possible. Once an order has been packed or handed to the carrier, changes may no longer be possible.' },
]

function HelpPage() {
  const [openQuestion, setOpenQuestion] = useState(0)
  const [email, setEmail] = useState('')

  const handleContact = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toastSuccess('Add a valid email address', 'We need it to prepare a support request.')
      return
    }
    toastSuccess('Support request prepared', `We’ll follow up with ${email.trim()}. This is a demo.`)
    setEmail('')
  }

  return (
    <StorePageLayout active="help" title="TrueVolt help center">
      <section className="helpHero">
        <div className="helpHeroIcon"><IoChatbubbleEllipsesOutline /></div>
        <span className="pageEyebrow">Real help, minus the runaround</span>
        <h1>How can we<br />make this easier?</h1>
        <p>Find quick answers about delivery, returns, and getting the most out of your order.</p>
        <Link to="/orders" className="helpTrackLink">Track an order <IoArrowForward /></Link>
      </section>

      <section className="helpQuickLinks">
        <Link to="/orders"><IoPaperPlaneOutline /><span><strong>Shipping &amp; delivery</strong><small>Track a package or check timing</small></span><IoArrowForward /></Link>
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
        <div><span className="pageEyebrow">Still need a hand?</span><h2>We’re happy to help.</h2><p>Leave your email and our demo assistant will prepare a follow-up.</p></div>
        <form onSubmit={handleContact}><input type="email" aria-label="Email for support" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} /><button type="submit">Contact support <IoArrowForward /></button></form>
      </section>
    </StorePageLayout>
  )
}
