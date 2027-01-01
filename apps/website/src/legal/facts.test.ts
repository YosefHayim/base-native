import { describe, expect, test } from 'vitest'

import license from '@/copy/license.json'
import privacy from '@/copy/privacy.json'
import refunds from '@/copy/refunds.json'
import terms from '@/copy/terms.json'
import website from '@/en.json'

import { legalFacts, writeFacts } from './facts'

const pageTexts = [
  { page: 'terms', text: JSON.stringify(terms) },
  { page: 'license', text: JSON.stringify(license) },
  { page: 'refunds', text: JSON.stringify(refunds) },
  { page: 'privacy', text: JSON.stringify(privacy) },
]

describe('the facts of the legal pages', () => {
  test.each(pageTexts)(
    'the $page page takes prices and addresses from the one list of facts',
    ({ text }) => {
      expect(text).not.toContain('$')
      expect(text).not.toContain('@')
      expect(text).not.toContain(legalFacts.sellerName)
    },
  )

  test('terms and refunds promise the same number of days', () => {
    const { refundDays } = legalFacts
    const buyingTerms = JSON.stringify(terms.buying)

    expect(writeFacts(terms.description)).toContain(`${refundDays} days`)
    expect(writeFacts(buyingTerms)).toContain(`within ${refundDays} days`)
    expect(writeFacts(refunds.description)).toContain(
      `within ${refundDays} days`,
    )
  })

  test.each([terms, license, refunds])(
    'the short answer of $title says that lifetime access isn’t for sale yet',
    ({ description }) => {
      expect(description).toContain('ifetime access')
      expect(description).toContain('isn’t for sale yet')
    },
  )

  test('the newsletter, the terms and the privacy page name the same discount', () => {
    const discount = '20% off'

    expect(website.footerNewsLine).toContain(discount)
    expect(JSON.stringify(terms.buying)).toContain(discount)
    expect(JSON.stringify(privacy)).toContain(discount)
  })
})
