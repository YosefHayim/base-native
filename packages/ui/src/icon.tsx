import { Circle, Path, Svg } from 'react-native-svg'

import { readIconDefinition, type IconName } from './icon-registry'
import { type ColorToken, readThemeColor } from './theme'

export { listIconNames } from './icon-registry'
export type { IconName } from './icon-registry'

export interface IconProps {
  color?: ColorToken | string
  height?: number
  name: IconName
  width?: number
}

export function Icon({ color = 'foreground', height, name, width }: IconProps) {
  const definition = readIconDefinition(name)
  const size = width ?? height ?? 24
  const iconHeight = height ?? width ?? size
  const stroke = readThemeColor(color)

  return (
    <Svg
      accessibilityElementsHidden={true}
      fill="none"
      height={iconHeight}
      importantForAccessibility="no-hide-descendants"
      viewBox={definition.viewBox}
      width={size}
    >
      {definition.shapes.map(function drawShape(shape) {
        if (shape.kind === 'circle') {
          return (
            <Circle
              cx={shape.cx}
              cy={shape.cy}
              fill={shape.isFilled ? stroke : 'none'}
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
      })}
    </Svg>
  )
}
