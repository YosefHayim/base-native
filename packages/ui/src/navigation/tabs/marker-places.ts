import { mix } from '../../motion/growing-shape'
import {
  type MarkerFrame,
  readFrameCenter,
} from '../../motion/moving-marker-shape'

// Page 0.5 is halfway between the first tab and the second.
export function readCenterBetweenPages(
  frames: readonly MarkerFrame[],
  page: number,
): number {
  const lastPage = frames.length - 1
  const reachedPage = Math.min(Math.max(page, 0), lastPage)
  const before = Math.floor(reachedPage)
  const frameBefore = frames[before]

  if (frameBefore == null) {
    return 0
  }

  const frameAfter = frames[before + 1] ?? frameBefore
  const centerBefore = readFrameCenter(frameBefore)
  const centerAfter = readFrameCenter(frameAfter)

  return mix(centerBefore, centerAfter, reachedPage - before)
}
