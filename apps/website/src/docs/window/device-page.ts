import { useSyncExternalStore } from 'react'

// The phone and the tablet on the stage open this page first. It is almost
// empty, so they don't load the whole website once more for one component.
export const DEVICE_PAGE = '/on-device'

// The name of the window tells the page in it where it stands.
export const DEVICE_WINDOW_NAME = 'touchmade-device'

const ASKED_PAGE = 'page'

export function writeDevicePageAddress() {
  const settings = new URLSearchParams({
    [ASKED_PAGE]: window.location.pathname,
  })

  return `${DEVICE_PAGE}?${settings}`
}

// The page of the component that the stage asked for, or null for anybody who
// opens the empty page by hand.
export function readAskedPage(): `/components/${string}` | null {
  const askedPage = new URLSearchParams(window.location.search).get(ASKED_PAGE)

  if (readIsInDevice() && isComponentPage(askedPage)) {
    return askedPage
  }

  return null
}

function isComponentPage(
  address: string | null,
): address is `/components/${string}` {
  return address?.startsWith('/components/') == true
}

export function useIsInDevice() {
  return useSyncExternalStore(followNothing, readIsInDevice, isNeverInDevice)
}

function followNothing() {
  return function stopFollowing() {}
}

function readIsInDevice() {
  if (typeof window == 'undefined') {
    return false
  }

  return window.parent != window && window.name == DEVICE_WINDOW_NAME
}

function isNeverInDevice() {
  return false
}
