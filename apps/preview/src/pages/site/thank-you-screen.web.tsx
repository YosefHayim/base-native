import { useState, useSyncExternalStore } from 'react'
import { BrandWord } from 'touchmade/brand-mark'

import { BACKEND_ADDRESS } from '@/backend-address'
import copy from '@/copy/thank-you.json'
import { writeFacts } from '@/legal/facts'
import { beforeBuyingLinks } from '@/legal/link-addresses'
import { LegalLinks } from '@/legal/links'
import { AccessCard } from '@/sale/access-card'
import { readCheckoutId } from '@/sale/checkout-id'
import { DarkWall } from '@/sale/dark-wall'
import { ThankWall } from '@/sale/thank-wall'
import { thankYouRules } from '@/sale/thank-you-rules'
import { useCheckoutPayment } from '@/sale/use-checkout-payment'
import { tidyName } from '@/sale/wall-words'

// Our server sends the buyer on: to their library, or to Polar's sign-in.
const LIBRARY = `${BACKEND_ADDRESS}/purchases/library`
// A changed name stays for this tab only.
const CHANGED_NAME_KEY = 'touchmade-thanked-name'

// Neither the day nor what the browser kept changes by itself.
function watchNothing() {
  return function stopWatching() {}
}

function readToday() {
  return new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function readChangedName() {
  return sessionStorage.getItem(CHANGED_NAME_KEY)
}

// The page is built ahead of time, before there is a visitor or a day.
function readBeforeVisit() {
  return ''
}

function readNothingYet() {
  return null
}

interface Buyer {
  checkoutId: string
  firstName: string
}

function ThanksForTheBuyer({ checkoutId, firstName }: Buyer) {
  const [typedName, setTypedName] = useState<string | null>(null)
  const date = useSyncExternalStore(watchNothing, readToday, readBeforeVisit)
  const changedName = useSyncExternalStore(
    watchNothing,
    readChangedName,
    readNothingYet,
  )
  const name = typedName ?? changedName ?? firstName

  function handleNameChange(newName: string) {
    setTypedName(newName)
    sessionStorage.setItem(CHANGED_NAME_KEY, newName)
  }

  return (
    <>
      <div className="thank-top">
        <div className="thank-words">
          <h1>{copy.title}</h1>
          <p>{copy.description}</p>
          {/* A form, so the checkout id is in no address. */}
          <form action={LIBRARY} method="post">
            <input name="checkoutId" type="hidden" value={checkoutId} />
            <button className="thank-open" type="submit">
              {copy.open}
            </button>
          </form>
          <small>{copy.inbox}</small>
        </div>
        <AccessCard date={date} name={tidyName(name)} />
      </div>

      <ThankWall
        canChangeName={firstName != ''}
        date={date}
        name={name}
        onNameChange={handleNameChange}
      />
    </>
  )
}

function BeforeThanks() {
  const checkoutId = useSyncExternalStore(
    watchNothing,
    readCheckoutId,
    readNothingYet,
  )
  const payment = useCheckoutPayment(checkoutId)

  if (payment.status == 'paid' && checkoutId != null) {
    return (
      <ThanksForTheBuyer
        checkoutId={checkoutId}
        firstName={payment.firstName}
      />
    )
  }

  // Without a checkout id the page leaves for pricing, so it shows nothing.
  if (checkoutId == null) {
    return null
  }

  let heading = copy.checkingTitle
  let explanation = copy.checking

  if (payment.status == 'slow') {
    heading = copy.slowTitle
    explanation = copy.slow
  }

  if (payment.status == 'unreachable') {
    heading = copy.slowTitle
    explanation = copy.unreachable
  }

  return (
    <>
      <div aria-live="polite" className="thank-waiting">
        <h1>{heading}</h1>
        <p>{explanation}</p>
      </div>
      <DarkWall />
    </>
  )
}

export function ThankYouScreen() {
  return (
    <main id="thank-you">
      <style>{thankYouRules}</style>

      <header>
        <a aria-label="Touchmade" href="/">
          <BrandWord label="Touchmade" />
        </a>
        <a href="/">{copy.back}</a>
      </header>

      <BeforeThanks />

      <footer id="docs-footer">
        <p>{writeFacts(copy.help)}</p>
        <nav aria-label={copy.legal}>
          <LegalLinks links={beforeBuyingLinks} />
        </nav>
      </footer>
    </main>
  )
}
