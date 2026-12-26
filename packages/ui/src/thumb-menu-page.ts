// A phone app has no page that scrolls by itself under a finger.
export function readPageScroll() {
  return { x: 0, y: 0 }
}

// A phone ends a child's press by handing the touch over, not by a click.
export function watchHeldClicks(
  _host: unknown,
  _openedByThisPress: { current: boolean },
): () => void {
  return function stopWatching() {}
}

export function holdPageStill(): () => void {
  return function letPageMove() {}
}
