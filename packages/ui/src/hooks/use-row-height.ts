import { useDesign } from '../design/design-provider'
import { useIsFinger } from './use-is-finger'

const TOUCH_ROW_HEIGHT = 44

export function useRowHeight(): number {
  const design = useDesign()
  const isFinger = useIsFinger()

  if (isFinger) {
    return Math.max(design.controlHeight, TOUCH_ROW_HEIGHT)
  }

  return design.controlHeightSmall
}
