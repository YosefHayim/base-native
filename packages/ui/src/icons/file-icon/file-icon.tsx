import type { StyleProp, ViewStyle } from 'react-native'
import { SvgXml } from 'react-native-svg'

import type { Design } from '../../design/design/design'
import { useDesign } from '../../design/design-provider'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import {
  type FileIconColors,
  type FileIconTone,
  readFileArtwork,
} from './registry'

export type FileIconVariant = FileIconTone
export type FileIconSize = 'sm' | 'md' | 'lg' | 'xl'

export { listFileIconKinds, readFileArtwork } from './registry'

interface FileIconProps {
  kind: string
  variant?: FileIconVariant
  size?: FileIconSize
  width?: number
  height?: number
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function FileIcon({
  kind,
  variant = 'default',
  size = 'md',
  width,
  height,
  style,
  entrance,
}: FileIconProps) {
  const design = useDesign()
  const colors = pickFileColors(design)
  const artwork = readFileArtwork(kind, variant, colors)

  if (artwork == null) {
    return null
  }

  const side = readFileIconSide(size)
  const drawnWidth = width ?? side
  const drawnHeight = height ?? side

  return (
    <Entrance preset={entrance} style={style}>
      <SvgXml
        aria-hidden={true}
        height={drawnHeight}
        width={drawnWidth}
        xml={artwork}
      />
    </Entrance>
  )
}

function pickFileColors(design: Design): FileIconColors {
  return {
    sheet: design.card,
    edge: design.switchTrack,
    ink: design.mutedForeground,
    graySheet: design.secondary,
    grayPaint: design.mutedForeground,
    grayInk: design.background,
  }
}

export function readFileIconSide(size: FileIconSize): number {
  switch (size) {
    case 'sm':
      return 24

    case 'md':
      return 40

    case 'lg':
      return 48

    case 'xl':
      return 64
  }
}
