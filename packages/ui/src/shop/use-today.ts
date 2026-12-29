import { useSyncExternalStore } from 'react'

// The day the app gives, or the one of the device. The server has no today, so
// the first picture never reads the clock.
export function useToday(givenDay: Date | undefined): Date | null {
  const deviceDay = useSyncExternalStore(watchNothing, readToday, readNoDay)

  if (givenDay != null) {
    return givenDay
  }

  if (deviceDay == null) {
    return null
  }

  return new Date(deviceDay)
}

function watchNothing() {
  return function stopWatching() {}
}

function readToday(): number | null {
  return new Date().setHours(0, 0, 0, 0)
}

function readNoDay(): number | null {
  return null
}
