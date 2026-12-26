import type { ReactNode } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path, Rect } from 'react-native-svg'

import { Entrance, type EntrancePreset } from './entrance'
import { useTheme } from './theme-provider'

export type PlayButtonSize = 'sm' | 'md' | 'lg' | 'xl'
export type PlayMarkKind = 'play' | 'pause'

interface PlayFaceProps {
  pressed: boolean
}

interface PlayMarkProps {
  side: number
}

interface PlayGlyphProps {
  mark: PlayMarkKind
  side: number
}

interface PlayButtonProps {
  mark?: PlayMarkKind
  size?: PlayButtonSize
  onPress?: () => void
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

function PlayMark({ side }: PlayMarkProps) {
  const theme = useTheme()

  return (
    <Svg height={side} viewBox="0 0 24 24" width={side}>
      <Path d="M9 7.5 V16.5 L16.5 12 Z" fill={theme.primaryForeground} />
    </Svg>
  )
}

function PauseMark({ side }: PlayMarkProps) {
  const theme = useTheme()
  const barWidth = 2
  const barHeight = 12
  const barTop = 6
  const leftBar = 8
  const rightBar = 14

  return (
    <Svg height={side} viewBox="0 0 24 24" width={side}>
      <Rect
        fill={theme.primaryForeground}
        height={barHeight}
        width={barWidth}
        x={leftBar}
        y={barTop}
      />
      <Rect
        fill={theme.primaryForeground}
        height={barHeight}
        width={barWidth}
        x={rightBar}
        y={barTop}
      />
    </Svg>
  )
}

function PlayGlyph({ mark, side }: PlayGlyphProps): ReactNode {
  switch (mark) {
    case 'play':
      return <PlayMark side={side} />

    case 'pause':
      return <PauseMark side={side} />
  }
}

export function PlayButton({
  mark = 'play',
  size = 'md',
  onPress,
  style,
  entrance = 'rise',
}: PlayButtonProps) {
  const theme = useTheme()
  const side = readPlayButtonSide(size)
  const radius = side / 2
  const press = onPress ?? null
  const hasPress = press != null
  const plate = {
    width: side,
    height: side,
    borderRadius: radius,
    backgroundColor: theme.primary,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  }

  const frame = { width: side, height: side }

  function pickPressedLook({ pressed }: PlayFaceProps) {
    if (pressed) {
      return [plate, looks.pressed]
    }

    return plate
  }

  if (hasPress) {
    return (
      <Entrance preset={entrance} style={[frame, style]}>
        <Pressable
          accessibilityLabel={readMarkName(mark)}
          accessibilityRole="button"
          onPress={press}
          style={pickPressedLook}
        >
          <PlayGlyph mark={mark} side={side} />
        </Pressable>
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance} style={[frame, style]}>
      <View style={plate}>
        <PlayGlyph mark={mark} side={side} />
      </View>
    </Entrance>
  )
}

const looks = StyleSheet.create({
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.96 }],
  },
})

function readMarkName(mark: PlayMarkKind): string {
  switch (mark) {
    case 'play':
      return 'Play'

    case 'pause':
      return 'Pause'
  }
}

function readPlayButtonSide(size: PlayButtonSize): number {
  switch (size) {
    case 'sm':
      return 32

    case 'md':
      return 40

    case 'lg':
      return 48

    case 'xl':
      return 56
  }
}
