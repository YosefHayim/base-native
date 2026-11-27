import { Path, Svg } from 'react-native-svg'

import {
  type BrandIconName,
  type BrandIconPath,
  readBrandIconDefinition,
} from './brand-icon-registry'
import { readThemeColor } from './theme'

export { listBrandIconNames } from './brand-icon-registry'
export type {
  BrandIconDefinition,
  BrandIconName,
  BrandIconPath,
} from './brand-icon-registry'

export interface BrandIconProps {
  color?: string
  height?: number
  name: BrandIconName
  width?: number
}

export function BrandIcon({ color, height, name, width }: BrandIconProps) {
  const definition = readBrandIconDefinition(name)
  const size = width ?? height ?? 24
  const iconHeight = height ?? width ?? size
  const shapes: readonly BrandIconPath[] = definition.paths ?? [
    { color: definition.color, d: definition.path },
  ]

  return (
    <Svg
      accessibilityElementsHidden={true}
      fill={color ?? readThemeColor(definition.color)}
      height={iconHeight}
      importantForAccessibility="no-hide-descendants"
      viewBox={definition.viewBox}
      width={size}
    >
      {shapes.map(function drawShape(shape) {
        return (
          <Path
            d={shape.d}
            fill={color ?? readThemeColor(shape.color)}
            fillRule={shape.fillRule}
            key={`${shape.color}-${shape.d}`}
            transform={shape.transform}
          />
        )
      })}
    </Svg>
  )
}
