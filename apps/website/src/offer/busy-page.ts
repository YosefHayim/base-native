import { isPageEffectPlaying } from '@/theme-effects/page-effect'

// Dialogs, search and the scenes of the theme on a phone lie over the page as
// a modal. The last four are the chat with the assistant, the website's menu, its
// settings and a field.
const BUSY_PARTS = [
  '[aria-modal="true"]',
  '[role="dialog"]',
  '[role="alertdialog"]',
  '[role="menu"]',
  '[role="listbox"]',
  'dialog[open]',
  '[role="banner"] [aria-expanded="true"]',
  '#stage-settings',
  ':is(input, textarea):focus',
]

const OFFER = '.offer'
const CONSENT = '.consent-card'

export function isConsentOpen(): boolean {
  return document.querySelector(CONSENT) != null
}

export function isPageBusy(): boolean {
  if (isPageEffectPlaying()) {
    return true
  }

  const busyParts = [...document.querySelectorAll(BUSY_PARTS.join(', '))]

  return busyParts.some(function isBesideOffer(part) {
    return part.closest(OFFER) == null
  })
}
