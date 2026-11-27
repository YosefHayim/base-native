import { SvgXml } from 'react-native-svg'

import { Entrance, type EntrancePreset } from './entrance'
import {
  readFileArtwork,
  type FileIconTones,
} from './file-icon-registry'

export type FileIconTone = keyof FileIconTones
export type FileIconSize = 's' | 'm' | 'l' | 'xl'

export { listFileIconKinds, readFileArtwork } from './file-icon-registry'

interface FileIconProps {
  kind: string
  tone?: FileIconTone
  size?: FileIconSize
  width?: number
  height?: number
  entrance?: EntrancePreset
}

export function FileIcon({
  kind,
  tone = 'default',
  size = 'm',
  width,
  height,
  entrance = 'rise',
}: FileIconProps) {
  const artwork = readFileArtwork(kind, tone)
  const isMissing = artwork == null

  if (isMissing) {
    return null
  }

  const side = readFileIconSide(size)
  const drawnWidth = width ?? side
  const drawnHeight = height ?? side
  // The parser turns aria-hidden into ariaHidden, which React warns about.
  const drawnArtwork = artwork.replaceAll(' aria-hidden="true"', '')

  return (
    <Entrance preset={entrance}>
      <SvgXml height={drawnHeight} width={drawnWidth} xml={drawnArtwork} />
    </Entrance>
  )
}

export function readFileIconSide(size: FileIconSize): number {
  switch (size) {
    case 's':
      return 24

    case 'm':
      return 40

    case 'l':
      return 48

    case 'xl':
      return 64
  }
}
