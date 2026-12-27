import { useSyncExternalStore } from 'react'
import { Dimensions, PixelRatio } from 'react-native'

// Pages are built ahead of time, for the density most screens have.
const USUAL_DENSITY = 2

// How many pixels of the screen one point has. It changes when somebody zooms
// or moves the window to another screen.
export function usePixelDensity() {
  return useSyncExternalStore(followWindow, readPixelDensity, readUsualDensity)
}

function followWindow(showChange: () => void) {
  const subscription = Dimensions.addEventListener('change', showChange)

  return function stopFollowing() {
    subscription.remove()
  }
}

function readPixelDensity() {
  return PixelRatio.get()
}

function readUsualDensity() {
  return USUAL_DENSITY
}
