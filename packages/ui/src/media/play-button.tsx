import type { ReactNode } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path, Rect } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    playButton: PlayButtonWords
  }
}

interface PlayButtonWords {
  play: string
  pause: string
}

const englishWords = {
  // Only heard, with a screen reader.
  play: 'Play',
  pause: 'Pause',
}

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
  words?: SomeWords<PlayButtonWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

function PlayMark({ side }: PlayMarkProps) {
  const design = useDesign()

  return (
    <Svg height={side} viewBox="0 0 24 24" width={side}>
      <Path d="M9 7.5 V16.5 L16.5 12 Z" fill={design.primaryForeground} />
    </Svg>
  )
}

function PauseMark({ side }: PlayMarkProps) {
  const design = useDesign()
  const barWidth = 2
  const barHeight = 12
  const barTop = 6
  const leftBar = 8
  const rightBar = 14

  return (
    <Svg height={side} viewBox="0 0 24 24" width={side}>
      <Rect
        fill={design.primaryForeground}
        height={barHeight}
        width={barWidth}
        x={leftBar}
        y={barTop}
      />
      <Rect
        fill={design.primaryForeground}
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
  words: ownWords,
  style,
  entrance,
}: PlayButtonProps) {
  const design = useDesign()
  const words = useWords('playButton', englishWords, ownWords)
  const side = readPlayButtonSide(size)
  const radius = side / 2
  const press = onPress ?? null
  const hasPress = press != null
  const plate = {
    width: side,
    height: side,
    borderRadius: radius,
    backgroundColor: design.primary,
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
          accessibilityLabel={words[mark]}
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
