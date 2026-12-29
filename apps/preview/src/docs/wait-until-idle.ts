const SOON_MILLISECONDS = 200
const LONGEST_WAIT_MILLISECONDS = 1500

// For whatever may come after the page itself.
export function waitUntilIdle(run: () => void) {
  // Safari doesn't tell when it is idle.
  if (typeof requestIdleCallback == 'undefined') {
    const timer = setTimeout(run, SOON_MILLISECONDS)

    return function stopTimer() {
      clearTimeout(timer)
    }
  }

  const idle = requestIdleCallback(run, { timeout: LONGEST_WAIT_MILLISECONDS })

  return function stopIdle() {
    cancelIdleCallback(idle)
  }
}
