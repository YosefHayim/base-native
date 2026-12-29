// The settings stand before the bar in the page, so Tab alone wouldn't lead from
// their button into them.
export function enterSettings() {
  const settings = document.getElementById('stage-settings')

  settings?.focus({ preventScroll: true })
}

export function goBackToSettingsButton() {
  const button = document.getElementById('stage-settings-button')

  button?.focus({ preventScroll: true })
}

export function listenForEscape(closeSettings: () => void) {
  function handleKey(event: KeyboardEvent) {
    const { target } = event

    if (event.key != 'Escape' || target instanceof Element == false) {
      return
    }

    const place = target.closest('#stage-settings,#stage-settings-button')
    // The same key first closes a list that a setting has opened.
    const openList = place?.querySelector('[aria-expanded=true]')

    if (place != null && openList == null) {
      closeSettings()
    }
  }

  document.addEventListener('keydown', handleKey)

  return function stopListening() {
    document.removeEventListener('keydown', handleKey)
  }
}
