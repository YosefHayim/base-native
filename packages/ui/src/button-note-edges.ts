export interface SeenEdges {
  left: number
  right: number
}

// A phone doesn't tell which parent cuts off what leaves it, so it is the screen.
export function readSeenEdges(
  _button: unknown,
  screenWidth: number,
): SeenEdges {
  return { left: 0, right: screenWidth }
}
