const GOLD = '#ffc61a'
// Gold alone is too pale on white.
const GOLD_EDGE = '#a86a00'

// Stars are gold everywhere, unless the app has a color of its own.
export function pickStarColors(ownColor: string | undefined) {
  if (ownColor == null) {
    return { color: GOLD, edgeColor: GOLD_EDGE }
  }

  return { color: ownColor, edgeColor: 'none' }
}
