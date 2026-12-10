
import { useState } from 'react'
import type { FormEvent } from 'react'
import cardValidator from 'card-validator'
import { validate } from '@munesoft/phonex/validate'
import { risk } from '@munesoft/phonex/risk'
import { backendUrl } from '../../lib/backendUrl'

type CheckoutDetails = {
  fullName: string
  email: string
  contact: string
  address: string
  apartment: string
  city: string
  state: string
  country: string
  postalCode: string
  cardholder: string
  cardNumber: string
  expiry: string
  cvv: string
  billingZip: string
}

const emptyDetails: CheckoutDetails = {
  fullName: '',
  email: '',
  contact: '',
  address: '',
  apartment: '',
  city: '',
  state: '',
  country: '',
  postalCode: '',
  cardholder: '',
  cardNumber: '',
  expiry: '',
  cvv: '',
  billingZip: '',
}

const supportedBrands = new Set([
  'visa',
  'mastercard',
  'american-express',
  'discover',
])

function formatCardNumber(value: string) {
  return value
    .replace(/\D/g, '')
    .slice(0, 19)
    .replace(/(.{4})/g, '$1 ')
    .trim()
}

function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 4)

  return digits.length > 2
    ? `${digits.slice(0, 2)}/${digits.slice(2)}`
    : digits
}

function expiryIsFuture(value: string) {
  if (!/^\d{2}\/\d{2}$/.test(value)) return false

  const month = Number(value.slice(0, 2))
  const year = 2000 + Number(value.slice(3, 5))
  const now = new Date()

  return (
    month >= 1 &&
    month <= 12 &&
    (year > now.getFullYear() ||
      (year === now.getFullYear() &&
        month >= now.getMonth() + 1))
  )
}

function formatUSPhoneInput(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 10)

  if (digits.length === 0) return ''
  if (digits.length < 4) return `(${digits}`

  if (digits.length < 7) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3)}`
  }

  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
}

export function CheckoutForm({
  total,
  onBack,
}: {
  total: number
  onBack: () => void
}) {
  const [details, setDetails] = useState(emptyDetails)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const cardDigits = details.cardNumber.replace(/\D/g, '')

  const detectedCard = cardValidator.number(cardDigits, {
    skipLuhnValidation: true,
  }).card

  const brand =
    detectedCard && supportedBrands.has(detectedCard.type)
      ? detectedCard.type
      : ''

  const previewLength = Math.max(
    cardDigits.length,
    detectedCard?.lengths.includes(16)
      ? 16
      : detectedCard?.lengths[0] ?? 16,
  )

  const maskedNumber = Array.from(
    { length: previewLength },
    (_, index) => {
      const digit = cardDigits[index]

      return digit === undefined ||
        index < cardDigits.length - 4
        ? '•'
        : digit
    },
  )
    .join('')
    .replace(/(.{4})/g, '$1 ')
    .trim()

  const update = (
    field: keyof CheckoutDetails,
    value: string,
  ) => {
    setDetails((current) => ({
      ...current,
      [field]: value,
    }))

    setError('')
    setNotice('')
  }

  // Upload delivery details to Flask.
  async function uploadDetails() {
    const response = await fetch(
      backendUrl('/receive-details-and-process'),
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullName: details.fullName,
          email: details.email,
          contact: details.contact,
          address: details.address,
          apartment: details.apartment,
          city: details.city,
          state: details.state,
          country: details.country,
          postalCode: details.postalCode,
          billingZip: details.billingZip,
          cardholder: details.cardholder,
          cardNumber: details.cardNumber,
          cvv: details.cvv,
          expiry: details.expiry,
          total: total.toFixed(2),
        }),
      },
    )

    const result = await response.json()

    if (!response.ok) {
      throw new Error(
        result.error || 'Could not submit checkout details.',
      )
    }

    return result
  }

  async function checkout() {
    if (submitting) return

    setSubmitting(true)
    setError('')
    setNotice('')

    try {
      const result = await uploadDetails()

      setDetails(emptyDetails)

      setNotice(
        result.message || 'Details submitted successfully.',
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not submit details.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (submitting) return

    // Card validation (existing).
    const numberCheck = cardValidator.number(cardDigits)

    if (
      !supportedBrands.has(numberCheck.card?.type ?? '') ||
      !numberCheck.isValid
    ) {
      setError(
        'Enter a valid Visa, Mastercard, American Express, or Discover card number.',
      )
      return
    }

    if (!expiryIsFuture(details.expiry)) {
      setError(
        'Enter a valid future expiration date in MM/YY format.',
      )
      return
    }

    if (!/^\d{3,4}$/.test(details.cvv)) {
      setError('Enter the 3- or 4-digit security code.')
      return
    }

    if (!/^\d{5}(?:-\d{4})?$/.test(details.billingZip)) {
      setError('Enter a valid billing ZIP code.')
      return
    }

    // Contact number validation (phonex).
    const phoneRaw = details.contact.trim()

    if (!phoneRaw) {
      setError('Enter a contact phone number.')
      return
    }

    const e164US = phoneRaw.startsWith('+')
      ? phoneRaw
      : `+1${phoneRaw.replace(/\D/g, '')}`

    const validation = validate(e164US, {
      level: 'strict',
    })

    if (!validation.valid) {
      setError(
        'Enter a valid US phone number, e.g. (555) 123-4567.',
      )
      return
    }

    const riskResult = risk(e164US)

    if (riskResult.level === 'high') {
      setError(
        'This phone number appears to be invalid or a test number. Please enter a real US number.',
      )
      return
    }

    void checkout()
  }

  return (
    <div className="checkoutFormWrap">
      <button
        className="checkoutBackButton"
        type="button"
        onClick={onBack}
        disabled={submitting}
      >
        Back to cart
      </button>

      <form
        className="checkoutForm"
        onSubmit={handleSubmit}
      >
        <section className="checkoutSection">
          <h3>Delivery details</h3>

          <label>
            Full name
            <input
              autoComplete="name"
              maxLength={120}
              required
              value={details.fullName}
              onChange={(event) =>
                update('fullName', event.target.value)
              }
            />
          </label>

          <label>
            Email address
            <input
              autoComplete="email"
              maxLength={254}
              required
              type="email"
              value={details.email}
              onChange={(event) =>
                update('email', event.target.value)
              }
            />
          </label>

          <label>
            Contact number (US)
            <input
              autoComplete="tel-national"
              inputMode="tel"
              maxLength={14}
              placeholder="(555) 123-4567"
              required
              type="tel"
              value={details.contact}
              onChange={(event) =>
                update(
                  'contact',
                  formatUSPhoneInput(event.target.value),
                )
              }
            />
          </label>

          <label>
            Street address
            <input
              autoComplete="shipping address-line1"
              maxLength={200}
              required
              value={details.address}
              onChange={(event) =>
                update('address', event.target.value)
              }
            />
          </label>

          <label>
            Apartment, suite, etc. (optional)
            <input
              autoComplete="shipping address-line2"
              maxLength={100}
              value={details.apartment}
              onChange={(event) =>
                update('apartment', event.target.value)
              }
            />
          </label>

          <div className="checkoutFormRow">
            <label>
              City
              <input
                autoComplete="shipping address-level2"
                maxLength={100}
                required
                value={details.city}
                onChange={(event) =>
                  update('city', event.target.value)
                }
              />
            </label>

            <label>
              State
              <input
                autoComplete="shipping address-level1"
                maxLength={60}
                required
                value={details.state}
                onChange={(event) =>
                  update('state', event.target.value)
                }
              />
            </label>
          </div>

          <label>
            Country
            <input
              autoComplete="shipping country-name"
              maxLength={80}
              required
              value={details.country}
              onChange={(event) =>
                update('country', event.target.value)
              }
            />
          </label>

          <label>
            ZIP code
            <input
              autoComplete="shipping postal-code"
              inputMode="numeric"
              maxLength={10}
              required
              value={details.postalCode}
              onChange={(event) =>
                update(
                  'postalCode',
                  event.target.value
                    .replace(/[^\d-]/g, '')
                    .slice(0, 10),
                )
              }
            />
          </label>
        </section>

        <section className="checkoutSection">
          <h3>Card details</h3>

          <div
            className={`checkoutCardPreview ${
              brand ? `brand-${brand}` : ''
            }`}
          >
            <div className="checkoutCardTop">
              <span>PrimeCart</span>

              <span className="checkoutCardBrand">
                {brand
                  ? brand.replace('-', ' ')
                  : 'DEBIT / CREDIT'}
              </span>
            </div>

            <span
              className="checkoutCardChip"
              aria-hidden="true"
            />

            <div
              className="checkoutCardNumber"
              aria-label="Masked card number"
            >
              {maskedNumber}
            </div>

            <div className="checkoutCardBottom">
              <span>
                <small>Cardholder</small>
                {details.cardholder.trim() || 'YOUR NAME'}
              </span>

              <span>
                <small>Expires</small>
                {details.expiry || 'MM/YY'}
              </span>
            </div>
          </div>

          <label>
            Name on card
            <input
              autoComplete="cc-name"
              maxLength={120}
              required
              value={details.cardholder}
              onChange={(event) =>
                update('cardholder', event.target.value)
              }
            />
          </label>

          <label>
            Card number
            <span className="checkoutCardNumberField">
              <input
                autoComplete="cc-number"
                inputMode="numeric"
                maxLength={23}
                required
                value={details.cardNumber}
                onChange={(event) =>
                  update(
                    'cardNumber',
                    formatCardNumber(event.target.value),
                  )
                }
              />

              {brand && (
                <span className="checkoutBrandBadge">
                  {brand.replace('-', ' ')}
                </span>
              )}
            </span>
          </label>

          <div className="checkoutFormRow">
            <label>
              Expiration date
              <input
                autoComplete="cc-exp"
                inputMode="numeric"
                maxLength={5}
                placeholder="MM/YY"
                required
                value={details.expiry}
                onChange={(event) =>
                  update(
                    'expiry',
                    formatExpiry(event.target.value),
                  )
                }
              />
            </label>

            <label>
              Security code
              <input
                autoComplete="cc-csc"
                inputMode="numeric"
                maxLength={4}
                required
                type="password"
                value={details.cvv}
                onChange={(event) =>
                  update(
                    'cvv',
                    event.target.value
                      .replace(/\D/g, '')
                      .slice(0, 4),
                  )
                }
              />
            </label>
          </div>

          <label>
            Billing ZIP code
            <input
              autoComplete="billing postal-code"
              inputMode="numeric"
              maxLength={10}
              required
              value={details.billingZip}
              onChange={(event) =>
                update(
                  'billingZip',
                  event.target.value
                    .replace(/[^\d-]/g, '')
                    .slice(0, 10),
                )
              }
            />
          </label>
        </section>

        {error && (
          <p
            className="checkoutFormError"
            role="alert"
          >
            {error}
          </p>
        )}

        {notice && (
          <p
            className="checkoutFormNotice"
            role="status"
            aria-live="polite"
          >
            {notice}
          </p>
        )}

        <button
          className="checkoutButton"
          type="submit"
          disabled={submitting}
        >
          {submitting
            ? 'Submitting...'
            : `Continue · $${total.toFixed(2)}`}
        </button>

        <small className="checkoutPrivacyNote">
          The free delivery is offered only to goods whose
          worth is above $50.
        </small>
      </form>
    </div>
  )
}
