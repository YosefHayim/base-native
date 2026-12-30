import { useState, useSyncExternalStore } from 'react'
import { BrandWord } from 'touchmade/brand-mark'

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

const LIBRARY = 'https://polar.sh/touchmade/portal'
const NAME_KEY = 'touchmade-thanked-name'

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

function readKeptName() {
  return localStorage.getItem(NAME_KEY) ?? ''
}

// The page is built ahead of time, before there is a visitor or a day.
function readBeforeVisit() {
  return ''
}

function readNoCheckoutYet() {
  return null
}

function ThanksForTheBuyer() {
  const [typedName, setTypedName] = useState<string | null>(null)
  const date = useSyncExternalStore(watchNothing, readToday, readBeforeVisit)
  const keptName = useSyncExternalStore(
    watchNothing,
    readKeptName,
    readBeforeVisit,
  )
  const name = typedName ?? keptName

  function handleNameChange(changedName: string) {
    setTypedName(changedName)
    localStorage.setItem(NAME_KEY, changedName)
  }

  return (
    <>
      <div className="thank-top">
        <div className="thank-words">
          <h1>{copy.title}</h1>
          <p>{copy.description}</p>
          <a className="thank-open" href={LIBRARY}>
            {copy.open}
          </a>
          <small>{copy.inbox}</small>
        </div>
        <AccessCard date={date} name={tidyName(name)} />
      </div>

      <ThankWall date={date} name={name} onNameChange={handleNameChange} />
    </>
  )
}

function BeforeThanks() {
  const checkoutId = useSyncExternalStore(
    watchNothing,
    readCheckoutId,
    readNoCheckoutYet,
  )
  const payment = useCheckoutPayment(checkoutId)

  // The checkout id is kept for this tab, so a reload asks about it again.
  function checkAgain() {
    window.location.reload()
  }

  if (payment == 'paid') {
    return <ThanksForTheBuyer />
  }

  let heading = copy.checkingTitle
  let explanation = copy.checking

  if (payment == 'unconfirmed') {
    heading = copy.unconfirmedTitle
    explanation = copy.unconfirmed
  }

  if (payment == 'unreachable') {
    heading = copy.unreachableTitle
    explanation = copy.unreachable
  }

  return (
    <>
      <noscript>
        <div className="thank-plain">
          <p>{copy.withoutScripts}</p>
          <a href="/pricing">{copy.pricing}</a>
        </div>
      </noscript>

      {checkoutId != null && (
        <>
          <div aria-live="polite" className="thank-waiting">
            <h1>{heading}</h1>
            <p>{explanation}</p>
            {payment != 'checking' && (
              <button className="thank-open" type="button" onClick={checkAgain}>
                {copy.again}
              </button>
            )}
          </div>
          <DarkWall />
        </>
      )}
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
