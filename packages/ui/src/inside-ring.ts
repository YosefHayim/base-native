import { Platform } from 'react-native'

const USUAL_GAP = 4

// The ring of the keys for a part whose surroundings cut off what stands out of
// it. It is thin, stays inside and follows the corners. A phone draws no ring.
export function drawInsideRing(corner: number, gap = USUAL_GAP) {
  if (Platform.OS != 'web') {
    return {}
  }

  return {
    borderRadius: corner,
    outlineOffset: -gap,
    outlineWidth: 1,
  }
}
