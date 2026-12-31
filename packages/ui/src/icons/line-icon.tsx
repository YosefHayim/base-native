import { readDesignColor } from '../design/design/design'
import { useDesign } from '../design/design-provider'
import { useRightToLeft } from '../hooks/use-right-to-left'
import {
  type DrawnIconProps,
  ICON_STROKE_WIDTH,
  type StraightShape,
} from './icon/shapes'
import { StraightLines } from './straight-lines/straight-lines'

interface LineIconProps extends DrawnIconProps {
  shapes: readonly StraightShape[]
  turnsInRightToLeft?: boolean
}

const ICON_SIDE = 24

// An icon made of straight lines only, so it needs no react-native-svg.
export function LineIcon({
  color = 'foreground',
  height,
  shapes,
  strokeWidth = ICON_STROKE_WIDTH,
  turnsInRightToLeft = false,
  width,
}: LineIconProps) {
  const design = useDesign()
  const isRightToLeft = useRightToLeft()
  const iconWidth = width ?? height ?? ICON_SIDE
  const lines = shapes.flatMap(function readLines(shape) {
    return shape.lines
  })

  return (
    <StraightLines
      color={readDesignColor(color, design)}
      height={height ?? iconWidth}
      isTurned={isRightToLeft && turnsInRightToLeft}
      lines={lines}
      squareSide={ICON_SIDE}
      thickness={strokeWidth}
      width={iconWidth}
    />
  )
}
