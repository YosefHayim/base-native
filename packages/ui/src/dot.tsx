import { type StyleProp, View, type ViewStyle } from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { useTheme } from './theme-provider'

export type DotSize = 'sm' | 'md' | 'lg' | 'xl'

interface DotProps {
  size?: DotSize
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function Dot({ size = 'md', style, entrance = 'rise' }: DotProps) {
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
    case 'sm':
      return 6

    case 'md':
      return 8

    case 'lg':
      return 10

    case 'xl':
      return 12
  }
}
