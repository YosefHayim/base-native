import { useSyncExternalStore } from 'react'

// Where somebody can support the library, such as
// 'https://github.com/sponsors/touchmade'. Empty is the switch: then nobody is
// asked, and the link at the end of the page is not there either. The same name
// then goes in .github/FUNDING.yml, for the Sponsor button of the repository.
export const SUPPORT_PAGE: string = ''

export const SUPPORT_PAGE_NAME = 'support-page'

// The built page carries the address, see +html.tsx, so the tests of the built
// website can open the same page with an address of their own.
export function readSupportPage(): string {
  // The app on a phone has no built page around it.
  if (typeof document == 'undefined') {
    return SUPPORT_PAGE
  }

  const addressInPage = document.querySelector<HTMLMetaElement>(
    `meta[name="${SUPPORT_PAGE_NAME}"]`,
  )

  return addressInPage?.content ?? SUPPORT_PAGE
}

export function useSupportPage(): string {
  return useSyncExternalStore(
    followNothing,
    readSupportPage,
    readSupportPageOfBuild,
  )
}

function followNothing() {
  return function stopFollowing() {}
}

function readSupportPageOfBuild() {
  return SUPPORT_PAGE
}
