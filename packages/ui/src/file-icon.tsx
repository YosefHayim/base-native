import { SvgXml } from 'react-native-svg'

import {
  type FileIconTone,
  listFileIconKinds as listArtworkFileIconKinds,
  readFileArtwork,
} from './file-icon-artwork'

const FILE_ICON_SIDE = 40

interface FileIconProps {
  kind: string
  tone?: FileIconTone
  width?: number
  height?: number
}

export function listFileIconKinds(): readonly string[] {
  return listArtworkFileIconKinds()
}

export function FileIcon({
  kind,
  tone = 'default',
  width,
  height,
}: FileIconProps) {
  const artwork = readFileArtwork(kind, tone)

  const isMissing = artwork == null

  if (isMissing) {
    return null
  }

  const drawnWidth = width ?? FILE_ICON_SIDE
  const drawnHeight = height ?? FILE_ICON_SIDE
  // The parser turns aria-hidden into ariaHidden, which React warns about.
  const drawnArtwork = artwork.replaceAll(' aria-hidden="true"', '')

  return <SvgXml height={drawnHeight} width={drawnWidth} xml={drawnArtwork} />
}
