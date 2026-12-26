import { type StyleProp, View, type ViewStyle } from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { useTheme } from './theme-provider'

export type DotSize = 's' | 'm' | 'l' | 'xl'

interface DotProps {
  size?: DotSize
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function Dot({ size = 'm', style, entrance = 'rise' }: DotProps) {
  const theme = useTheme()
  const side = readDotSide(size)
  const radius = side / 2
  const dotStyle = {
    width: side,
    height: side,
    borderRadius: radius,
    backgroundColor: theme.foreground,
  }

  return (
    <Entrance preset={entrance} style={[dotStyle, style]}>
      <View style={dotStyle} />
    </Entrance>
  )
}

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
