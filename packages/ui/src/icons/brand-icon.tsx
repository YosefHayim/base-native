import { useId } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'
import { SvgXml } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import {
  type BrandIconName,
  readBrandIconDefinition,
} from './brand-icon-registry'
import { BRAND_SHADE_ID } from './brand-icon-svgs'

export type { BrandIconDefinition, BrandIconName } from './brand-icon-registry'
export { listBrandIconNames } from './brand-icon-registry'

export interface BrandIconProps {
  color?: string
  height?: number
  name: BrandIconName
  style?: StyleProp<ViewStyle>
  width?: number
}

export function BrandIcon({
  color,
  height,
  name,
  style,
  width,
}: BrandIconProps) {
  const design = useDesign()
  const definition = readBrandIconDefinition(name)
  const size = width ?? height ?? 24
  const iconHeight = height ?? width ?? size
  const isMonochrome = color != null
  const shadeId = useId()
  const artwork = isMonochrome ? definition.monoSvg : definition.svg
  const xml = artwork.replaceAll(BRAND_SHADE_ID, shadeId)
  const fill = color ?? design.foreground

  return (
    <SvgXml
      fill={fill}
      height={iconHeight}
      style={style}
      width={size}
      xml={xml}
    />
  )
}
