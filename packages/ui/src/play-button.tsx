import type { ReactNode } from 'react'
import { Pressable, View } from 'react-native'
import Svg, { Path, Rect } from 'react-native-svg'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

export type PlayButtonSize = 's' | 'm' | 'l' | 'xl'
export type PlayMarkKind = 'play' | 'pause'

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

function PauseMark({ side }: PlayMarkProps) {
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

interface PlayGlyphProps {
  mark: PlayMarkKind
  side: number
}

function PlayGlyph({ mark, side }: PlayGlyphProps): ReactNode {
  switch (mark) {
    case 'play':
      return <PlayMark side={side} />

    case 'pause':
      return <PauseMark side={side} />
  }
}

interface PlayButtonProps {
  mark?: PlayMarkKind
  size?: PlayButtonSize
  onPress?: () => void
  entrance?: EntrancePreset
}

export function PlayButton({
  mark = 'play',
  size = 'm',
  onPress,
  entrance = 'rise',
}: PlayButtonProps) {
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
      <Entrance preset={entrance} style={plate}>
        <Pressable accessibilityRole="button" onPress={press} style={plate}>
          <PlayGlyph mark={mark} side={side} />
        </Pressable>
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance} style={plate}>
      <View style={plate}>
        <PlayGlyph mark={mark} side={side} />
      </View>
    </Entrance>
  )
}
