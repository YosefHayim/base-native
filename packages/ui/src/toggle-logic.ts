export function pickTogglePressed(
  pressed: boolean | null,
  fallbackPressed: boolean,
): boolean {
  const isPressedMissing = pressed == null

  if (isPressedMissing) {
    return fallbackPressed
  }

  return pressed
}
