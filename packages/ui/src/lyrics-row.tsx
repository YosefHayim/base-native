import { memo, useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  Pressable,
  StyleSheet,
  View,
} from 'react-native'
import { useIsRightToLeft } from './audio-player-wave'
import {
  type BreakRow,
  type LyricsRow,
  type LyricsWord,
  readLetterLight,
  readSungShare,
  type SungRow,
  UNSUNG_LIGHT,
} from './lyrics-lines'
import { canUseNativeDriver } from './native-driver'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

export type LyricsSize = 'sm' | 'md' | 'lg'

interface LyricsRowViewProps {
  row: LyricsRow
  isActive: boolean
  // Only the row being sung is told where the song is, so only it draws again.
  position: number | null
  light: number
  size: LyricsSize
  breakLabel: string
  onMeasure: (rowId: string, rowHeight: number) => void
  onPress: ((seconds: number) => void) | undefined
}

interface PressState {
  pressed: boolean
}

export const LyricsRowView = memo(function LyricsRowView({
  row,
  isActive,
  position,
  light,
  size,
  breakLabel,
  onMeasure,
  onPress,
}: LyricsRowViewProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const isRightToLeft = useIsRightToLeft()
  const [glow] = useState(function createGlow() {
    return new Animated.Value(light)
  })
  const [growth] = useState(function createGrowth() {
    return new Animated.Value(Number(isActive))
  })

  useEffect(
    function followLight() {
      if (isActive) {
        glow.setValue(1)
        return
      }

      Animated.timing(glow, {
        toValue: light,
        duration: pickMotionMilliseconds(isMotionReduced, FADE_MILLISECONDS),
        easing: Easing.out(Easing.quad),
        useNativeDriver: canUseNativeDriver(),
      }).start()
    },
    [isActive, light, isMotionReduced, glow],
  )

  useEffect(
    function growWhileSung() {
      Animated.timing(growth, {
        toValue: Number(isActive),
        duration: pickMotionMilliseconds(isMotionReduced, GROW_MILLISECONDS),
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      }).start()
    },
    [isActive, isMotionReduced, growth],
  )

  function measureRow(event: LayoutChangeEvent) {
    onMeasure(row.id, event.nativeEvent.layout.height)
  }

  function jumpHere() {
    if (onPress != null) {
      onPress(row.start)
    }
  }

  function pickSizeLook() {
    switch (size) {
      case 'sm':
        return looks.smallLine

      case 'md':
        return looks.mediumLine

      case 'lg':
        return looks.largeLine
    }
  }

  function pickPressLook({ pressed }: PressState) {
    return [looks.press, pressed && looks.pressed]
  }

  const scale = growth.interpolate({
    inputRange: [0, 1],
    outputRange: [RESTING_SCALE, 1],
  })

  // The row being sung sets its own light word by word.
  let rowLight: Animated.Value | number = glow

  if (isActive) {
    rowLight = 1
  }

  let name = breakLabel

  if (row.kind == 'line') {
    name = row.text
  }

  return (
    <View onLayout={measureRow}>
      <Pressable
        accessibilityLabel={name}
        accessibilityRole={pickRole(onPress != null)}
        aria-current={isActive}
        disabled={onPress == null}
        onPress={jumpHere}
        style={pickPressLook}
      >
        <Animated.View
          style={[
            looks.row,
            isRightToLeft && looks.rightToLeftRow,
            { opacity: rowLight, transform: [{ scale }] },
          ]}
        >
          {row.kind == 'line' && (
            <LineWords
              position={position}
              row={row}
              textLook={[looks.line, pickSizeLook()]}
            />
          )}
          {row.kind == 'break' && <BreakDots position={position} row={row} />}
        </Animated.View>
      </Pressable>
    </View>
  )
})

function pickRole(isPressable: boolean) {
  if (isPressable) {
    return 'button'
  }

  return 'text'
}

interface LineWordsProps {
  row: SungRow
  position: number | null
  textLook: object[]
}

function LineWords({ row, position, textLook }: LineWordsProps) {
  if (position == null) {
    return <Text style={textLook}>{row.text}</Text>
  }

  return (
    <Text style={textLook}>
      {Array.from(row.words.entries(), function showWord([wordNumber, word]) {
        const isLast = wordNumber == row.words.length - 1
        const share = readSungShare(word, position)

        return (
          <Text key={wordNumber}>
            <SungWord share={share} word={word} />
            {isLast == false && ' '}
          </Text>
        )
      })}
    </Text>
  )
}

interface SungWordProps {
  word: LyricsWord
  share: number
}

// Only the word being sung is taken apart: letters that join, as in Arabic,
// stay joined everywhere else.
function SungWord({ word, share }: SungWordProps) {
  if (share == 0 || share == 1) {
    return <Text style={{ opacity: mixLight(share) }}>{word.text}</Text>
  }

  const letters = Array.from(word.text)

  return letters.map(function lightLetter(letter, letterNumber) {
    const light = readLetterLight({
      letterNumber,
      letterCount: letters.length,
      share,
    })

    return (
      // biome-ignore lint/suspicious/noArrayIndexKey: the letters of a word never change places
      <Text key={letterNumber} style={{ opacity: mixLight(light) }}>
        {letter}
      </Text>
    )
  })
}

function mixLight(share: number): number {
  return UNSUNG_LIGHT + (1 - UNSUNG_LIGHT) * share
}

interface BreakDotsProps {
  row: BreakRow
  position: number | null
}

// Three dots fill one after the other until the singing goes on.
function BreakDots({ row, position }: BreakDotsProps) {
  const looks = useLooks(describeLooks)
  let share = 0

  if (position != null) {
    share = readSungShare(row, position)
  }

  return (
    <View style={looks.dots}>
      {DOTS.map(function drawDot(dot) {
        const filled = Math.min(Math.max(share * DOTS.length - dot, 0), 1)
        const dotLook = {
          opacity: mixLight(filled),
          transform: [{ scale: 0.8 + filled * 0.2 }],
        }

        return <View key={dot} style={[looks.dot, dotLook]} />
      })}
    </View>
  )
}

const DOTS = [0, 1, 2]
const RESTING_SCALE = 0.95
const FADE_MILLISECONDS = 420
const GROW_MILLISECONDS = 420

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    press: {
      borderRadius: theme.radiusLarge,
      userSelect: 'none',
    },
    pressed: {
      backgroundColor: theme.accent,
    },
    row: {
      paddingVertical: 10,
      transformOrigin: 'left center',
    },
    rightToLeftRow: {
      transformOrigin: 'right center',
    },
    line: {
      color: theme.foreground,
      fontWeight: '700',
      letterSpacing: -0.4,
    },
    smallLine: {
      fontSize: 18,
      lineHeight: 24,
    },
    mediumLine: {
      fontSize: 24,
      lineHeight: 31,
    },
    largeLine: {
      fontSize: 32,
      lineHeight: 40,
    },
    dots: {
      height: 24,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    dot: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: theme.foreground,
    },
  })

  return looks
}

prepareLooks(describeLooks)
