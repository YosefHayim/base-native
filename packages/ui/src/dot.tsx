import { View } from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

export type DotSize = 's' | 'm' | 'l' | 'xl'

function readDotSide(size: DotSize): number {
  switch (size) {
    case 's':
      return 6

    case 'm':
      return 8

    case 'l':
      return 10

    case 'xl':
      return 12
  }
}

interface DotProps {
  size?: DotSize
  entrance?: EntrancePreset
}

export function Dot({ size = 'm', entrance = 'rise' }: DotProps) {
  const side = readDotSide(size)
  const radius = side / 2
  const dotStyle = {
    width: side,
    height: side,
    borderRadius: radius,
    backgroundColor: theme.foreground,
  }

  return (
    <Entrance preset={entrance} style={dotStyle}>
      <View style={dotStyle} />
    </Entrance>
  )
}
