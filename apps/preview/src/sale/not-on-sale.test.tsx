import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test, vi } from 'vitest'

import pricing from '@/copy/pricing.json'

import { LifetimeAccess } from '@/front-page/lifetime-access'
import { Buy } from '@/pricing/buy'

import { CHECKOUT_LINK, isOnSale } from './checkout-link'
import { readFrontQuestions, readPricingQuestions } from './words'

vi.mock('@/docs/shell/action-link', function drawPlainLink() {
  return {
    ActionLink({ label }: { label: string }) {
      return <a href="/pricing">{label}</a>
    },
  }
})

// The legal links and the waiting list need the app around them.
vi.mock('@/legal/links', function leaveOutLinks() {
  return {
    LegalLinks() {
      return null
    },
  }
})

vi.mock('@/pricing/waiting-list/form', function drawPlainForm() {
  return {
    WaitingListForm() {
      return <p>{pricing.tellMe}</p>
    },
  }
})

test.skipIf(isOnSale)(
  'while there is no checkout link, neither price offers to buy',
  function offersNothing() {
    const offers = renderToStaticMarkup(
      <>
        <LifetimeAccess />
        <Buy />
      </>,
    )

    expect(CHECKOUT_LINK).toBe('')
    expect(offers).not.toContain('Get lifetime access')
    expect(offers).not.toContain('polar.sh')
    expect(offers).toContain('Nothing is on sale yet')
    expect(offers).toContain('Tell me when it is ready')
  },
)

test('before the sale the questions say there is no date', function answersAsToday() {
  const pricingAnswers = JSON.stringify(readPricingQuestions(false))
  const frontAnswers = JSON.stringify(readFrontQuestions(false))

  expect(pricingAnswers).toContain('There is no date yet')
  expect(frontAnswers).toContain('Later we will sell')
})
