import { SvgXml } from 'react-native-svg'

import {
  type FlagShape,
  listFlagCodes as listArtworkFlagCodes,
  readFlagArtwork,
} from './flag-artwork'

const FLAG_SHORT_SIDE = 20

interface FlagProps {
  code: string
  shape?: FlagShape
  width?: number
  height?: number
}

function readFlagWidth(shape: FlagShape): number {
  switch (shape) {
    case 'rectangle':
      return 30

    case 'square':
      return FLAG_SHORT_SIDE

    case 'circle':
      return FLAG_SHORT_SIDE
  }
}

export function listFlagCodes(): readonly string[] {
  return listArtworkFlagCodes()
}

export function Flag({ code, shape = 'rectangle', width, height }: FlagProps) {
  const artwork = readFlagArtwork(code, shape)

  const isMissing = artwork == null

  if (isMissing) {
    return null
  }

  const drawnWidth = width ?? readFlagWidth(shape)
  const drawnHeight = height ?? FLAG_SHORT_SIDE

  return <SvgXml height={drawnHeight} width={drawnWidth} xml={artwork} />
}
