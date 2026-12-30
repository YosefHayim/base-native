import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test, vi } from 'vitest'

import pricing from '@/copy/pricing.json'

import { LifetimeAccess } from '@/front-page/lifetime-access'
import { legalFacts } from '@/legal/facts'
import { Buy } from '@/pricing/buy'

import {
  readLicenseCopy,
  readPrivacyCopy,
  readRefundsCopy,
  readTermsCopy,
} from './legal-copy'
import { readFrontQuestions, readPricingQuestions } from './words'

const MADE_UP_LINK = 'https://buy.polar.sh/polar_cl_made_up_for_this_test'

vi.mock('./checkout-link', function useMadeUpLink() {
  return {
    CHECKOUT_LINK: 'https://buy.polar.sh/polar_cl_made_up_for_this_test',
    isOnSale: true,
  }
})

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

test.each([
  { place: 'the front page', Offer: LifetimeAccess },
  { place: 'the pricing page', Offer: Buy },
])(
  'on $place the same price stands beside a plain link to the checkout',
  function sellsAtOnePrice({ Offer }) {
    const offer = renderToStaticMarkup(<Offer />)

    expect(offer).toContain(legalFacts.launchPrice)
    expect(offer).toContain(`href="${MADE_UP_LINK}"`)
    expect(offer).toContain('Get lifetime access')
    expect(offer).not.toContain('Nothing is on sale yet')
    expect(offer).not.toContain('Tell me when it is ready')
  },
)

test('once on sale, no legal page or answer says that nothing is for sale', function tellsOneStory() {
  const shownTexts = JSON.stringify([
    readTermsCopy(true),
    readRefundsCopy(true),
    readLicenseCopy(true),
    readPrivacyCopy(true),
    readFrontQuestions(true),
    readPricingQuestions(true),
  ])

  expect(shownTexts).not.toContain('for sale yet')
  expect(shownTexts).not.toContain('goes on sale')
  expect(shownTexts).not.toContain('There is no date yet')
  expect(shownTexts).not.toContain('Later we will sell')
})
