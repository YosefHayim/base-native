import { Platform } from 'react-native'
import { Circle, Path, Svg } from 'react-native-svg'

import {
  type IconDefinition,
  type IconName,
  readIconDefinition,
} from './icon-registry'
import { type ColorToken, readThemeColor } from './theme'
import { useTheme } from './theme-provider'

export type { IconName } from './icon-registry'
export { listIconNames } from './icon-registry'

export interface IconProps {
  color?: ColorToken | string
  height?: number
  name: IconName
  width?: number
}

function pickShapeFill(isFilled: boolean, stroke: string) {
  if (isFilled) {
    return stroke
  }

  return 'none'
}

function drawIconShapes(definition: IconDefinition, stroke: string) {
  return definition.shapes.map(function drawShape(shape) {
    const isCircle = shape.kind == 'circle'

    if (isCircle) {
      return (
        <Circle
          cx={shape.cx}
          cy={shape.cy}
          fill={pickShapeFill(shape.isFilled, stroke)}
          key={shape.id}
          r={shape.r}
          stroke={stroke}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={definition.strokeWidth}
        />
      )
    }

    return (
      <Path
        d={shape.d}
        fill="none"
        key={shape.id}
        stroke={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={definition.strokeWidth}
      />
    )
  })
}

export function Icon({ color = 'foreground', height, name, width }: IconProps) {
  const theme = useTheme()
  const definition = readIconDefinition(name)
  const size = width ?? height ?? 24
  const iconHeight = height ?? width ?? size
  const stroke = readThemeColor(color, theme)
  const isWeb = Platform.OS == 'web'
  const drawingShapes = drawIconShapes(definition, stroke)

  if (isWeb) {
    return (
      <Svg
        fill="none"
        height={iconHeight}
        viewBox={definition.viewBox}
        width={size}
      >
        {drawingShapes}
      </Svg>
    )
  }

  return (
    <Svg
      accessibilityElementsHidden={true}
      fill="none"
      height={iconHeight}
      importantForAccessibility="no-hide-descendants"
      viewBox={definition.viewBox}
      width={size}
    >
      {drawingShapes}
    </Svg>
  )
}
