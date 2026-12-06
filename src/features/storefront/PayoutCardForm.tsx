import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import cardValidator from 'card-validator'
import { apiRequest } from '../../lib/api'

type CardBrand = 'visa' | 'mastercard' | 'american-express' | 'discover'

type BinLookup = {
  brand: string
  fundingType: string
  country: string
  bankName: string
  fastFundsEligible: boolean
}

export type PayoutCardPayload = {
  cardholderName: string
  cardNumber: string
  expiry: string
  billingZip: string
  cvv?: string
}

type PayoutCardFormProps = {
  requireCvv?: boolean
  tokenizePayoutCard: (payload: PayoutCardPayload) => Promise<void>
}

const rejectedFundingMessage =
  'Credit and prepaid cards are not supported for payouts. Please enter a US debit card.'
const rejectedCountryMessage =
  'Only US-issued debit cards are supported for payouts.'

const brandLabels: Record<CardBrand, string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  'american-express': 'Amex',
  discover: 'Discover',
}

async function lookupCardBin(binPrefix: string) {
  return apiRequest<BinLookup>('/bin-lookup', {
    method: 'POST',
    body: JSON.stringify({ binPrefix }),
  })
}

function cardBrand(value: string): CardBrand | null {
  const detected = cardValidator.number(value, { skipLuhnValidation: true }).card
    ?.type
  return detected && detected in brandLabels ? detected as CardBrand : null
}

function formatCardNumber(value: string) {
  return value
    .replace(/\D/g, '')
    .slice(0, 19)
    .replace(/(.{4})/g, '$1 ')
    .trim()
}

function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 4)
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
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
      (year === now.getFullYear() && month >= now.getMonth() + 1))
  )
}

export function PayoutCardForm({
  requireCvv = false,
  tokenizePayoutCard,
}: PayoutCardFormProps) {
  const [cardholderName, setCardholderName] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [expiry, setExpiry] = useState('')
  const [billingZip, setBillingZip] = useState('')
  const [cvv, setCvv] = useState('')
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [binInfo, setBinInfo] = useState<BinLookup | null>(null)
  const [binError, setBinError] = useState('')
  const [isCheckingBin, setIsCheckingBin] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submissionError, setSubmissionError] = useState('')
  const binRequest = useRef(0)
  const sensitiveValues = useRef({ cardNumber: '', expiry: '', cvv: '' })

  const digits = cardNumber.replace(/\D/g, '')
  const brand = cardBrand(digits)
  const cardNumberValidation =
    digits.length >= 13 ? cardValidator.number(digits) : null
  const binPrefix =
    digits.length >= 6 ? digits.slice(0, Math.min(digits.length, 8)) : ''

  useEffect(() => {
    setBinInfo(null)
    setBinError('')
    if (!binPrefix) {
      setIsCheckingBin(false)
      return
    }

    const requestId = ++binRequest.current
    setIsCheckingBin(true)
    const timer = window.setTimeout(() => {
      void lookupCardBin(binPrefix)
        .then((result) => {
          if (binRequest.current === requestId) setBinInfo(result)
        })
        .catch((error: unknown) => {
          if (binRequest.current === requestId) {
            setBinError(
              error instanceof Error
                ? error.message
                : 'We could not verify this card. Please try again.',
            )
          }
        })
        .finally(() => {
          if (binRequest.current === requestId) setIsCheckingBin(false)
        })
    }, 400)

    return () => {
      window.clearTimeout(timer)
      binRequest.current += 1
    }
  }, [binPrefix])

  useEffect(() => {
    return () => {
      binRequest.current += 1
      sensitiveValues.current = { cardNumber: '', expiry: '', cvv: '' }
    }
  }, [])

  const errors = {
    cardholderName:
      cardholderName.trim().split(/\s+/).filter(Boolean).length < 2
        ? 'Enter your legal first and last name.'
        : '',
    cardNumber:
      digits.length < 13 || digits.length > 19
        ? 'Enter a card number with 13 to 19 digits.'
        : !brand
          ? 'Use a Visa, Mastercard, American Express, or Discover card.'
          : cardNumberValidation && !cardNumberValidation.isPotentiallyValid
            ? 'Check the card number and try again.'
            : '',
    expiry: expiryIsFuture(expiry) ? '' : 'Enter a valid future date as MM/YY.',
    billingZip: /^\d{5}(?:-\d{4})?$/.test(billingZip)
      ? ''
      : 'Enter a 5-digit ZIP code or ZIP+4.',
    cvv:
      !requireCvv || /^\d{3,4}$/.test(cvv)
        ? ''
        : 'Enter a valid security code.',
  }
  const fundingType = binInfo?.fundingType.toUpperCase()
  const country = binInfo?.country.toUpperCase()
  const cardRejected = Boolean(
    binInfo && (fundingType !== 'DEBIT' || country !== 'US'),
  )
  const canSubmit =
    Object.values(errors).every((error) => !error) &&
    Boolean(brand) &&
    Boolean(cardNumberValidation?.isValid) &&
    Boolean(binInfo) &&
    !cardRejected &&
    !isCheckingBin &&
    !binError &&
    !isSubmitting

  const fieldError = (name: keyof typeof errors) =>
    touched[name] && errors[name] ? (
      <span className="payoutFieldError" id={`${name}-error`}>
        {errors[name]}
      </span>
    ) : null

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setTouched({
      cardholderName: true,
      cardNumber: true,
      expiry: true,
      billingZip: true,
      cvv: true,
    })
    if (!canSubmit) return

    setIsSubmitting(true)
    setSubmissionError('')
    const payload: PayoutCardPayload = {
      cardholderName: cardholderName.trim(),
      cardNumber: digits,
      expiry,
      billingZip,
      ...(requireCvv ? { cvv } : {}),
    }
    setCardNumber('')
    setExpiry('')
    setCvv('')
    sensitiveValues.current = { cardNumber: '', expiry: '', cvv: '' }
    setBinInfo(null)
    try {
      await tokenizePayoutCard(payload)
    } catch (error) {
      setSubmissionError(
        error instanceof Error
          ? error.message
          : 'The card could not be secured. Please try again.',
      )
    } finally {
      payload.cardNumber = ''
      payload.expiry = ''
      if (payload.cvv) payload.cvv = ''
      setIsSubmitting(false)
    }
  }

  return (
    <form className="payoutCardForm" onSubmit={handleSubmit} noValidate>
      <label>
        Cardholder legal name
        <input
          required
          autoComplete="cc-name"
          value={cardholderName}
          onBlur={() =>
            setTouched((current) => ({ ...current, cardholderName: true }))
          }
          onChange={(event) => setCardholderName(event.target.value)}
          aria-invalid={Boolean(
            touched.cardholderName && errors.cardholderName,
          )}
          aria-describedby={
            touched.cardholderName ? 'cardholderName-error' : undefined
          }
        />
        {fieldError('cardholderName')}
      </label>

      <label>
        Debit card number
        <span className="payoutCardNumberInput">
          <input
            required
            autoComplete="cc-number"
            inputMode="numeric"
            value={cardNumber}
            onBlur={() =>
              setTouched((current) => ({ ...current, cardNumber: true }))
            }
            onChange={(event) => {
              const value = formatCardNumber(event.target.value)
              sensitiveValues.current.cardNumber = value
              setCardNumber(value)
            }}
            aria-invalid={Boolean(
              (touched.cardNumber || digits.length >= 13) && errors.cardNumber,
            )}
            aria-describedby={
              touched.cardNumber || digits.length >= 13
                ? 'cardNumber-error'
                : undefined
            }
          />
          {brand && (
            <span className="payoutBrandBadge">{brandLabels[brand]}</span>
          )}
        </span>
        {(touched.cardNumber || digits.length >= 13) && errors.cardNumber && (
          <span className="payoutFieldError" id="cardNumber-error">
            {errors.cardNumber}
          </span>
        )}
        {isCheckingBin && (
          <span className="payoutStatus" aria-live="polite">
            <span className="payoutSpinner" aria-hidden="true" />
            Verifying card…
          </span>
        )}
        {binError && <span className="payoutFieldError">{binError}</span>}
        {binInfo && !cardRejected && (
          <span className="payoutVerified">
            ✓ {binInfo.bankName || binInfo.brand} · US Debit
            {binInfo.fastFundsEligible ? ' · Instant Payout Eligible' : ''}
          </span>
        )}
        {binInfo && fundingType !== 'DEBIT' && (
          <span className="payoutFieldError" role="alert">
            {rejectedFundingMessage}
          </span>
        )}
        {binInfo && country !== 'US' && (
          <span className="payoutFieldError" role="alert">
            {rejectedCountryMessage}
          </span>
        )}
      </label>

      <div className="payoutFormRow">
        <label>
          Expiration date
          <input
            required
            autoComplete="cc-exp"
            inputMode="numeric"
            placeholder="MM/YY"
            value={expiry}
            onBlur={() =>
              setTouched((current) => ({ ...current, expiry: true }))
            }
            onChange={(event) => {
              const value = formatExpiry(event.target.value)
              sensitiveValues.current.expiry = value
              setExpiry(value)
            }}
            aria-invalid={Boolean(touched.expiry && errors.expiry)}
            aria-describedby={touched.expiry ? 'expiry-error' : undefined}
          />
          {fieldError('expiry')}
        </label>
        <label>
          Billing ZIP code
          <input
            required
            autoComplete="postal-code"
            inputMode="numeric"
            value={billingZip}
            onBlur={() =>
              setTouched((current) => ({ ...current, billingZip: true }))
            }
            onChange={(event) =>
              setBillingZip(
                event.target.value.replace(/[^\d-]/g, '').slice(0, 10),
              )
            }
            aria-invalid={Boolean(touched.billingZip && errors.billingZip)}
            aria-describedby={
              touched.billingZip ? 'billingZip-error' : undefined
            }
          />
          {fieldError('billingZip')}
        </label>
      </div>

      {requireCvv && (
        <label>
          Security code
          <input
            required
            autoComplete="cc-csc"
            inputMode="numeric"
            value={cvv}
            onBlur={() => setTouched((current) => ({ ...current, cvv: true }))}
            onChange={(event) => {
              const value = event.target.value.replace(/\D/g, '').slice(0, 4)
              sensitiveValues.current.cvv = value
              setCvv(value)
            }}
            aria-invalid={Boolean(touched.cvv && errors.cvv)}
            aria-describedby={touched.cvv ? 'cvv-error' : undefined}
          />
          {fieldError('cvv')}
        </label>
      )}

      {submissionError && (
        <span className="payoutFieldError" role="alert">
          {submissionError}
        </span>
      )}
      <button
        className="payoutSubmitButton"
        type="submit"
        disabled={!canSubmit}
        aria-busy={isSubmitting}
      >
        {isSubmitting && <span className="payoutSpinner" aria-hidden="true" />}
        {isSubmitting ? 'Securing card…' : 'Save debit card'}
      </button>
    </form>
  )
}
