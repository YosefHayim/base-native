import { TOUCH_SIDE } from '../design/design/design'
import { useDesign } from '../design/design-provider'
import { useIsFinger } from './use-is-finger'

export function useRowHeight(): number {
  const design = useDesign()
  const isFinger = useIsFinger()

  if (isFinger) {
    return Math.max(design.controlHeight, TOUCH_SIDE)
  }

  return design.controlHeightSmall
}
