import { useSyncExternalStore } from 'react'

const PHONE_WINDOW = '(width < 640px)'

export function useIsPhone(): boolean {
  return useSyncExternalStore(followWindow, readIsPhone, readBuiltPage)
}

function followWindow(showNewWindow: () => void) {
  const phoneWindow = window.matchMedia(PHONE_WINDOW)

  phoneWindow.addEventListener('change', showNewWindow)

  return function stopFollowing() {
    phoneWindow.removeEventListener('change', showNewWindow)
  }
}

function readIsPhone() {
  return window.matchMedia(PHONE_WINDOW).matches
}

function readBuiltPage() {
  return false
}
