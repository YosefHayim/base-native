// The app has no keyboard focus to look after.
export function enterSettings() {}

export function goBackToSettingsButton() {}

export function listenForEscape(_closeSettings: () => void) {
  return function stopListening() {}
}
