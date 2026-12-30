import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { NOINDEX_TAG } from '../build-steps/built-pages.ts'
import { builtFolder } from '../build-steps/open-built-site.ts'
import { CHECKOUT_LINK, isOnSale } from '../src/sale/checkout-link.ts'

function readBuiltPage(file: string) {
  return readFileSync(`${builtFolder}/${file}`, 'utf8')
}

const PAGES_WITH_A_PRICE = ['(docs)/index.html', '(docs)/pricing.html']

describe('selling lifetime access', () => {
  test.skipIf(isOnSale).each(PAGES_WITH_A_PRICE)(
    'without a checkout link %s offers nothing to buy',
    (file) => {
      const page = readBuiltPage(file)

      expect(page).not.toContain('buy.polar.sh')
      expect(page).not.toContain('class="buy-key"')
    },
  )

  test.runIf(isOnSale).each(PAGES_WITH_A_PRICE)(
    '%s links to the checkout without any script',
    (file) => {
      expect(readBuiltPage(file)).toContain(`href="${CHECKOUT_LINK}"`)
    },
  )

  test('the page after a purchase is hidden from search and the sitemap', () => {
    expect(readBuiltPage('thank-you.html')).toContain(NOINDEX_TAG)
    expect(readBuiltPage('sitemap.xml')).not.toContain('thank-you')
  })

  test('the page after a purchase never says that a payment worked', () => {
    const page = readBuiltPage('thank-you.html')

    expect(page).not.toContain('Open your library')
    expect(page).not.toContain('payment was successful')
    // Who handles the payment is for the legal pages, not for this one.
    expect(page).not.toContain('>Polar')
  })
})
