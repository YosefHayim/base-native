// Letting go of a finger may still move the page a little.
const WALKED_AWAY_PIXELS = 40

// Somebody pressed a part that is still loading. Escape takes the press back,
// and whoever turns to something else or scrolls on no longer waits for it.
export function followLeaving(slot: Element, onLeave: () => void) {
  const pressedAt = slot.getBoundingClientRect().top

  function handleKey(event: KeyboardEvent) {
    if (event.key == 'Escape' || event.key == 'Tab') {
      onLeave()
    }
  }

  function handleTurnToOther(event: Event) {
    const isSamePart =
      event.target instanceof Node && slot.contains(event.target)

    if (isSamePart == false) {
      onLeave()
    }
  }

  function handleScroll() {
    const { top } = slot.getBoundingClientRect()

    if (Math.abs(top - pressedAt) > WALKED_AWAY_PIXELS) {
      onLeave()
    }
  }

  document.addEventListener('keydown', handleKey)
  document.addEventListener('focusin', handleTurnToOther)
  document.addEventListener('pointerdown', handleTurnToOther)
  document.addEventListener('scroll', handleScroll, { capture: true })

  return function stopFollowing() {
    document.removeEventListener('keydown', handleKey)
    document.removeEventListener('focusin', handleTurnToOther)
    document.removeEventListener('pointerdown', handleTurnToOther)
    document.removeEventListener('scroll', handleScroll, { capture: true })
  }
}
