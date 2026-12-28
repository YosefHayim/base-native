const listeners = new Set<() => void>()

// The link at the end of every page knocks, and the banner opens.
export const settingsDoor = {
  knock() {
    for (const openSettings of listeners) {
      openSettings()
    }
  },

  listen(openSettings: () => void) {
    listeners.add(openSettings)

    return function stopListening() {
      listeners.delete(openSettings)
    }
  },
}
