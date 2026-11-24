import { Pressable, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { theme } from './theme'

export type PlayButtonSize = 's' | 'm' | 'l' | 'xl'

function readPlayButtonSide(size: PlayButtonSize): number {
  switch (size) {
    case 's':
      return 32

    case 'm':
      return 40

    case 'l':
      return 48

    case 'xl':
      return 56
  }
}

interface PlayMarkProps {
  side: number
}

function PlayMark({ side }: PlayMarkProps) {
  return (
    <Svg height={side} viewBox="0 0 24 24" width={side}>
      <Path d="M9 7.5 V16.5 L16.5 12 Z" fill={theme.primaryForeground} />
    </Svg>
  )
}

interface PlayButtonProps {
  size?: PlayButtonSize
  onPress?: () => void
}

export function PlayButton({ size = 'm', onPress }: PlayButtonProps) {
  const side = readPlayButtonSide(size)
  const radius = side / 2
  const press = onPress ?? null
  const hasPress = press != null
  const plate = {
    width: side,
    height: side,
    borderRadius: radius,
    backgroundColor: theme.foreground,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  }

  if (hasPress) {
    return (
      <Pressable accessibilityRole="button" onPress={press} style={plate}>
        <PlayMark side={side} />
      </Pressable>
    )
  }

  return (
    <View style={plate}>
      <PlayMark side={side} />
    </View>
  )
}
