import { useSyncExternalStore } from 'react'

import { siteUrl } from '@/docs/shell/docs-urls'

import { PROJECT_KEY } from './settings'

export const PROJECT_KEY_NAME = 'statistics-project-key'

// The built page carries the key, see +html.tsx, so the tests of the built
// website can open the same page with a key of their own.
export function readProjectKey(): string {
  const keyInPage = document.querySelector<HTMLMetaElement>(
    `meta[name="${PROJECT_KEY_NAME}"]`,
  )

  return chooseProjectKey(
    keyInPage?.content ?? PROJECT_KEY,
    window.location.origin,
  )
}

// The real key counts on the real website and nowhere else, so nobody who works
// on the website, and no test, ever ends up in the counts.
export function chooseProjectKey(keyInPage: string, origin: string): string {
  if (keyInPage == PROJECT_KEY && origin != siteUrl) {
    return ''
  }

  return keyInPage
}

export function useIsStatisticsOn(): boolean {
  return useSyncExternalStore(followNothing, readIsOn, readIsOnInBuiltPage)
}

function followNothing() {
  return function stopFollowing() {}
}

function readIsOn() {
  return readProjectKey() != ''
}

// The page is built before there is a visitor to ask.
function readIsOnInBuiltPage() {
  return false
}
