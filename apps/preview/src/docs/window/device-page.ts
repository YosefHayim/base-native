import { useSyncExternalStore } from 'react'

const DEVICE_MARK = 'inside-device'

// The phone and the tablet on the stage open the page of the component with
// this mark. The page then shows only the component, as an app would.
export function writeDevicePageAddress() {
  return `${window.location.pathname}?${DEVICE_MARK}`
}

export function useIsInDevice() {
  return useSyncExternalStore(followNothing, readIsInDevice, isNeverInDevice)
}

function followNothing() {
  return function stopFollowing() {}
}

function readIsInDevice() {
  if (typeof window == 'undefined' || window.location == null) {
    return false
  }

  const isInsideAnotherPage = window.parent != window
  const settings = new URLSearchParams(window.location.search)

  return isInsideAnotherPage && settings.has(DEVICE_MARK)
}

function isNeverInDevice() {
  return false
}
