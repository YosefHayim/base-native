import { SvgXml } from 'react-native-svg'

import {
  type BrandIconName,
  readBrandIconDefinition,
} from './brand-icon-registry'
import { readThemeColor } from './theme'

export { listBrandIconNames } from './brand-icon-registry'
export type { BrandIconDefinition, BrandIconName } from './brand-icon-registry'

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

  return (
    <SvgXml
      accessibilityElementsHidden={true}
      fill={color ?? readThemeColor(definition.color)}
      height={iconHeight}
      importantForAccessibility="no-hide-descendants"
      width={size}
      xml={definition.svg}
    />
  )
}
