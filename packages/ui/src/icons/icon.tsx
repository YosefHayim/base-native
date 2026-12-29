import { useContext } from 'react'
import { I18nManager, Platform, StyleSheet } from 'react-native'
import { Circle, G, Path, Rect, Svg } from 'react-native-svg'
import { type ColorToken, readDesignColor } from '../design/design'
import { useDesign } from '../design/design-provider'
import { sharedDirection } from '../design/shared-direction'
import { type IconName, readIconDefinition } from './icon-registry'
import type { IconShape } from './icon-shapes'

export type { IconGroup, IconName } from './icon-registry'
export { listIconGroups, listIconNames } from './icon-registry'

export interface IconProps {
  color?: ColorToken | string
  height?: number
  name: IconName
  strokeWidth?: number
  width?: number
}

interface IconShapeDrawingProps {
  shape: IconShape
  stroke: string
  strokeWidth: number
}

// A dot is a little wider than the line beside it, at every thickness.
const DOT_RADIUS_PER_STROKE_WIDTH = 0.8

function pickCircleFill(isFilled: boolean, stroke: string) {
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
          fill={pickCircleFill(shape.isFilled, stroke)}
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

export function Icon({
  color = 'foreground',
  height,
  name,
  strokeWidth,
  width,
}: IconProps) {
  const design = useDesign()
  const definition = readIconDefinition(name)
  const size = width ?? height ?? 24
  const iconHeight = height ?? width ?? size
  const stroke = readDesignColor(color, design)
  const lineWidth = strokeWidth ?? definition.strokeWidth
  const isRightToLeft = useIsRightToLeft()
  const isTurned = isRightToLeft && definition.turnsInRightToLeft
  const isWeb = Platform.OS == 'web'
  const drawing = (
    <G
      fill="none"
      stroke={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={lineWidth}
    >
      {definition.shapes.map(function drawShape(shape) {
        return (
          <IconShapeDrawing
            key={shape.id}
            shape={shape}
            stroke={stroke}
            strokeWidth={lineWidth}
          />
        )
      })}
    </G>
  )

  if (isWeb) {
    return (
      <Svg
        fill="none"
        height={iconHeight}
        style={isTurned && looks.turned}
        viewBox={definition.viewBox}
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
      style={isTurned && looks.turned}
      viewBox={definition.viewBox}
      width={size}
    >
      {drawing}
    </Svg>
  )
}

// A phone follows its own language, the web follows the DirectionProvider.
function useIsRightToLeft(): boolean {
  const direction = useContext(sharedDirection)

  if (Platform.OS == 'web') {
    return direction == 'rtl'
  }

  return I18nManager.getConstants().isRTL
}

const looks = StyleSheet.create({
  turned: {
    transform: [{ scaleX: -1 }],
  },
})
