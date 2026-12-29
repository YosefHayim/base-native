import { expect, spyOn, waitFor } from 'storybook/test'

import { SUPPORT_PAGE_NAME } from '@/support/support-page'

export const MADE_UP_PAGE = 'https://github.com/sponsors/made-up-for-this-story'
export const LONGEST_ARRIVAL = { timeout: 6000 }

export function forgetSupport() {
  window.localStorage.removeItem('touchmade-support-asked-at')
}

// The built page carries the address of the page for support. A story carries
// one of its own.
export function writeSupportPage(supportPage: string) {
  const address = document.createElement('meta')

  address.name = SUPPORT_PAGE_NAME
  address.content = supportPage
  document.head.append(address)

  return function removeSupportPage() {
    address.remove()
  }
}

// The website looks for the cookie question every time it may invite somebody.
// After two more looks it would have come.
export async function waitForTwoMoreLooks() {
  const lookOnPage = spyOn(document, 'querySelector')

  await waitFor(function hasLookedTwice() {
    const looks = lookOnPage.mock.calls.filter(function isForCookies([part]) {
      return part == '.consent-card'
    })

    expect(looks.length).toBeGreaterThanOrEqual(2)
  }, LONGEST_ARRIVAL)

  lookOnPage.mockRestore()
}
