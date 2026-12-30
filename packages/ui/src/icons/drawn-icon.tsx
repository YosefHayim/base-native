import { Platform, StyleSheet } from 'react-native'
import { Circle, G, Path, Rect, Svg } from 'react-native-svg'
import { type ColorToken, readDesignColor } from '../design/design'
import { useDesign } from '../design/design-provider'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { ICON_STROKE_WIDTH, ICON_VIEW_BOX, type IconShape } from './icon-shapes'

// What every icon takes, however it is imported.
export interface DrawnIconProps {
  color?: ColorToken | string
  height?: number
  strokeWidth?: number
  width?: number
}

interface IconDrawingProps extends DrawnIconProps {
  isFilled?: boolean
  shapes: readonly IconShape[]
  turnsInRightToLeft?: boolean
}

interface IconShapeDrawingProps {
  shape: IconShape
  stroke: string
  strokeWidth: number
}

// A dot is a little wider than the line beside it, at every thickness.
const DOT_RADIUS_PER_STROKE_WIDTH = 0.8

function pickFill(isFilled: boolean, stroke: string) {
  if (isFilled) {
    return stroke
  }

  return 'none'
}

function IconShapeDrawing({
  shape,
  stroke,
  strokeWidth,
}: IconShapeDrawingProps) {
  switch (shape.kind) {
    case 'path':
      return <Path d={shape.d} />

    case 'box':
      return (
        <Rect
          height={shape.height}
          rx={shape.corner}
          width={shape.width}
          x={shape.x}
          y={shape.y}
        />
      )

    case 'circle':
      return (
        <Circle
          cx={shape.cx}
          cy={shape.cy}
          fill={pickFill(shape.isFilled, stroke)}
          r={shape.r}
        />
      )

    case 'dot':
      return (
        <Circle
          cx={shape.cx}
          cy={shape.cy}
          fill={stroke}
          r={strokeWidth * DOT_RADIUS_PER_STROKE_WIDTH}
          stroke="none"
        />
      )
  }
}

export function DrawnIcon({
  color = 'foreground',
  height,
  isFilled = false,
  shapes,
  strokeWidth = ICON_STROKE_WIDTH,
  turnsInRightToLeft = false,
  width,
}: IconDrawingProps) {
  const design = useDesign()
  const size = width ?? height ?? 24
  const iconHeight = height ?? width ?? size
  const stroke = readDesignColor(color, design)
  const isRightToLeft = useRightToLeft()
  const isTurned = isRightToLeft && turnsInRightToLeft
  const drawing = (
    <G
      fill={pickFill(isFilled, stroke)}
      stroke={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={strokeWidth}
    >
      {shapes.map(function drawShape(shape) {
        return (
          <IconShapeDrawing
            key={shape.id}
            shape={shape}
            stroke={stroke}
            strokeWidth={strokeWidth}
          />
        )
      })}
    </G>
  )

  if (Platform.OS == 'web') {
    return (
      <Svg
        fill="none"
        height={iconHeight}
        style={isTurned && styles.turned}
        viewBox={ICON_VIEW_BOX}
        width={size}
      >
        {drawing}
      </Svg>
    )
  }

  return (
    <Svg
      accessibilityElementsHidden={true}
      fill="none"
      height={iconHeight}
      importantForAccessibility="no-hide-descendants"
      style={isTurned && styles.turned}
      viewBox={ICON_VIEW_BOX}
      width={size}
    >
      {drawing}
    </Svg>
  )
}

const styles = StyleSheet.create({
  turned: {
    transform: [{ scaleX: -1 }],
  },
})
