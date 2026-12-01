import { useEffect, useRef, useState } from 'react'
import { Outlet, createRootRoute, useRouterState } from '@tanstack/react-router'
import { IoChatbubbleEllipsesOutline, IoClose, IoSend } from 'react-icons/io5'
import { Toaster } from 'sileo'
import { toastSuccess } from '../lib/toast'

import '../styles.css'
import 'sileo/styles.css'

export const Route = createRootRoute({
  component: RootComponent,
})

type Message = {
  id: number
  from: 'bot' | 'user'
  text: string
}

const welcomeMessage: Message = {
  id: 1,
  from: 'bot',
  text: 'Hi! How can I help you today?'
}

function getBotReply(message: string) {
  const text = message.toLowerCase()

  if (text.includes('shipping') || text.includes('delivery')) {
    return 'We offer free shipping on orders over $50.'
  }

  if (text.includes('return') || text.includes('refund')) {
    return 'You can return eligible items within 30 days of delivery.'
  }

  if (text.includes('order') || text.includes('track')) {
    return 'Please provide your order number and I can help you check its status.'
  }

  if (text.includes('payment') || text.includes('pay')) {
    return 'We accept major cards and secure online payments.'
  }

  return "I'm here to help with orders, shipping, returns, and product questions."
}

function BotAssistant() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([welcomeMessage])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'end'
    })
  }, [messages, isTyping])

  const sendMessage = (event: React.FormEvent) => {
    event.preventDefault()

    const trimmed = input.trim()

    if (!trimmed) return

    const userMessage: Message = {
      id: Date.now(),
      from: 'user',
      text: trimmed
    }

    setMessages((current) => [...current, userMessage])
    setInput('')
    setIsTyping(true)

    setTimeout(() => {
      const botMessage: Message = {
        id: Date.now() + 1,
        from: 'bot',
        text: getBotReply(trimmed)
      }

      setMessages((current) => [...current, botMessage])
      setIsTyping(false)
    }, 800)
  }

  return (
    <>
      <button
        className="botLauncher"
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? 'Close assistant' : 'Open assistant'}
      >
        {isOpen ? <IoClose /> : <IoChatbubbleEllipsesOutline />}
      </button>

      {isOpen && (
        <section className="botPanel" aria-label="Customer support assistant">
          <header className="botHeader">
            <div>
              <strong>TrueVolt Assistant</strong>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close assistant"
            >
              <IoClose />
            </button>
          </header>

          <div className="botMessages">
            {messages.map((message) => (
              <div
                className={`botMessage ${message.from}`}
                key={message.id}
              >
                {message.text}
              </div>
            ))}

            {isTyping && (
              <div className="botMessage bot typing">
                Typing...
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <form className="botForm" onSubmit={sendMessage}>
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about an order, shipping, or returns"
              aria-label="Message the assistant"
            />

            <button type="submit" aria-label="Send message">
              <IoSend />
            </button>
          </form>
        </section>
      )}
    </>
  )
}

function RootComponent() {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })

  const hideBotRoutes = ['/login', '/register', '/signup']
  const isBotVisible = !hideBotRoutes.some((route) =>
    pathname.startsWith(route)
  )

  useEffect(() => {
    const handleNewsletter = () =>
      toastSuccess('You’re on the list', 'Newsletter sign-up is simulated for this demo.')
    window.addEventListener('truevolt:newsletter', handleNewsletter)
    return () => window.removeEventListener('truevolt:newsletter', handleNewsletter)
  }, [])

  return (
    <>
      <Toaster
        position="top-center"
        theme="light"
        offset={{ top: 16 }}
        options={{ fill: '#101316', roundness: 24 }}
      />
      <Outlet />
      {isBotVisible && <BotAssistant />}      
      
    </>
  )
}
