import { useState, useSyncExternalStore } from 'react'
import { BrandWord } from 'touchmade/brand-mark'

import copy from '@/copy/thank-you.json'
import { writeFacts } from '@/legal/facts'
import { beforeBuyingLinks } from '@/legal/link-addresses'
import { LegalLinks } from '@/legal/links'
import { AccessCard } from '@/sale/access-card'
import { isOnSale } from '@/sale/checkout-link'
import { ThankWall } from '@/sale/thank-wall'
import { thankYouRules } from '@/sale/thank-you-rules'
import { tidyName } from '@/sale/wall-words'

const LIBRARY = 'https://polar.sh/touchmade/portal'
const NAME_KEY = 'touchmade-thanked-name'

// Neither the day nor the kept name changes by itself, so nothing is watched.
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

export function ThankYouScreen() {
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
    <main id="thank-you">
      <style>{thankYouRules}</style>

      <header>
        <a aria-label="Touchmade" href="/">
          <BrandWord label="Touchmade" />
        </a>
        <a href="/">{copy.back}</a>
      </header>

      <div className="thank-top">
        <div className="thank-words">
          <h1>{copy.title}</h1>
          {isOnSale && <p>{copy.description}</p>}
          {isOnSale == false && <p>{copy.notOnSale}</p>}
          {isOnSale && (
            <>
              <a className="thank-open" href={LIBRARY}>
                {copy.open}
              </a>
              <small>{copy.inbox}</small>
            </>
          )}
        </div>
        <AccessCard date={date} name={tidyName(name)} />
      </div>

      <ThankWall date={date} name={name} onNameChange={handleNameChange} />

      <footer id="docs-footer">
        <p>{writeFacts(copy.help)}</p>
        <nav aria-label={copy.legal}>
          <LegalLinks links={beforeBuyingLinks} />
        </nav>
      </footer>
    </main>
  )
}
