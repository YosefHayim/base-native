import { useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  Pressable,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { CheckMark } from '../../icons/check-mark'
import { MovingNumber } from '../../motion/moving-number/moving-number'
import { Avatar } from '../../people/avatar/avatar'
import { Text } from '../../words-and-labels/text/text'
import type { PollCount, PollOption, PollVoter } from './rules'

interface PollAnswerProps {
  option: PollOption
  count: PollCount
  chosen: boolean
  multiple: boolean
  resultsShown: boolean
  final: boolean
  disabled: boolean
  spokenLabel: string
  onPress: () => void
}

interface AnswerWordsProps {
  option: PollOption
  percent: number
  chosen: boolean
  multiple: boolean
  resultsShown: boolean
  final: boolean
  ink: string
  checkInk: string
}

interface MarkerProps {
  chosen: boolean
  multiple: boolean
  ink: string
  checkInk: string
}

// The own answer is drawn twice: dark words on the row, light words on the bar.
// Both lie in the same place, so a letter changes exactly where the bar ends.
export function PollAnswer({
  option,
  count,
  chosen,
  multiple,
  resultsShown,
  final,
  disabled,
  spokenLabel,
  onPress,
}: PollAnswerProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  const [rowWidth, setRowWidth] = useState(0)

  let shownShare = 0

  if (resultsShown) {
    shownShare = count.percent / 100
  }

  const filled = useMovingAmount(shownShare, FILL_MILLISECONDS)

  // Quick, because words in the middle of two colors are hard to read.
  const owned = useMovingAmount(
    Number(chosen && resultsShown),
    COLOR_MILLISECONDS,
  )

  let hiddenShift = -rowWidth

  if (isRightToLeft) {
    hiddenShift = rowWidth
  }

  const barShift = filled.interpolate({
    inputRange: [0, 1],
    outputRange: [hiddenShift, 0],
  })

  const wordsShift = filled.interpolate({
    inputRange: [0, 1],
    outputRange: [-hiddenShift, 0],
  })

  function measureWidth(event: LayoutChangeEvent) {
    setRowWidth(event.nativeEvent.layout.width)
  }

  const words = {
    option,
    percent: count.percent,
    chosen,
    multiple,
    resultsShown,
    final,
  }

  let role: 'radio' | 'checkbox' = 'radio'

  if (multiple) {
    role = 'checkbox'
  }

  return (
    <Pressable
      accessibilityLabel={spokenLabel}
      accessibilityRole={role}
      aria-checked={chosen}
      aria-disabled={disabled}
      disabled={disabled}
      onLayout={measureWidth}
      onPress={onPress}
      style={function pickRowLook({ pressed }) {
        return [styles.row, pressed && styles.pressedRow]
      }}
    >
      {rowWidth > 0 && (
        <Animated.View
          style={[
            styles.bar,
            styles.othersBar,
            { transform: [{ translateX: barShift }] },
          ]}
        />
      )}

      <AnswerWords
        {...words}
        checkInk={design.primaryForeground}
        ink={design.foreground}
      />

      {rowWidth > 0 && (
        <Animated.View
          aria-hidden
          importantForAccessibility="no-hide-descendants"
          style={[
            styles.bar,
            styles.ownBar,
            { opacity: owned, transform: [{ translateX: barShift }] },
          ]}
        >
          <Animated.View
            style={[
              styles.ownWords,
              { transform: [{ translateX: wordsShift }] },
            ]}
          >
            <AnswerWords
              {...words}
              checkInk={design.primary}
              ink={design.primaryForeground}
            />
          </Animated.View>
        </Animated.View>
      )}
    </Pressable>
  )
}

function AnswerWords({
  option,
  percent,
  chosen,
  multiple,
  resultsShown,
  final,
  ink,
  checkInk,
}: AnswerWordsProps) {
  const styles = useStyles(createStyles)
  const shown = useMovingAmount(Number(resultsShown), FILL_MILLISECONDS)
  const voters = option.voters ?? []
  const shownVoters = voters
    .slice(0, MOST_FACES)
    .map(function readVoter(voter): PollVoter {
      if (typeof voter == 'string') {
        return { name: voter }
      }

      return voter
    })

  const arrival = shown.interpolate({
    inputRange: [0, 1],
    outputRange: [6, 0],
  })

  let percentText = '0%'

  if (resultsShown) {
    percentText = `${percent}%`
  }

  return (
    <View style={styles.words}>
      {final == false && (
        <Marker
          checkInk={checkInk}
          chosen={chosen}
          ink={ink}
          multiple={multiple}
        />
      )}

      <View style={styles.labelLine}>
        <Text style={[styles.label, { color: ink }]}>{option.label}</Text>
        {final && chosen && <CheckMark color={ink} />}
      </View>

      <Animated.View
        style={[
          styles.outcome,
          { opacity: shown, transform: [{ translateY: arrival }] },
        ]}
      >
        {shownVoters.length > 0 && (
          <View style={styles.faces}>
            {shownVoters.map(function drawFace({ name, person }) {
              return (
                <View key={name} style={styles.face}>
                  <Avatar
                    entrance="none"
                    name={name}
                    person={person}
                    size="sm"
                  />
                </View>
              )
            })}
          </View>
        )}

        <MovingNumber
          usualEffect="count"
          frameStyle={styles.percentPlace}
          style={[styles.percent, { color: ink }]}
        >
          {percentText}
        </MovingNumber>
      </Animated.View>
    </View>
  )
}

function Marker({ chosen, multiple, ink, checkInk }: MarkerProps) {
  const styles = useStyles(createStyles)

  return (
    <View
      style={[
        styles.marker,
        multiple && styles.squareMarker,
        chosen && { borderColor: ink, backgroundColor: ink },
      ]}
    >
      {chosen && (
        <View style={styles.markerCheck}>
          <CheckMark color={checkInk} />
        </View>
      )}
    </View>
  )
}

const FILL_MILLISECONDS = 700
const COLOR_MILLISECONDS = 90
const MOST_FACES = 3

function useMovingAmount(amount: number, milliseconds: number): Animated.Value {
  const timeScale = useTimeScale()
  const moving = useAnimatedValue(amount)

  useEffect(
    function moveToAmount() {
      const move = Animated.timing(moving, {
        toValue: amount,
        duration: milliseconds * timeScale,
        easing: Easing.bezier(0.22, 1, 0.36, 1),
        useNativeDriver: canUseNativeDriver(),
      })

      move.start()

      return function stopMoving() {
        move.stop()
      }
    },
    [amount, milliseconds, moving, timeScale],
  )

  return moving
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    row: {
      minHeight: design.controlHeightLarge + 8,
      overflow: 'hidden',
      justifyContent: 'center',
      borderRadius: design.radiusNotice,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    pressedRow: {
      backgroundColor: design.secondaryPressed,
    },
    bar: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      overflow: 'hidden',
      borderRadius: design.radiusNotice,
      borderCurve: 'continuous',
    },
    othersBar: {
      opacity: 0.65,
      backgroundColor: design.switchTrack,
    },
    ownBar: {
      backgroundColor: design.primary,
    },
    ownWords: {
      flex: 1,
      justifyContent: 'center',
    },
    words: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 12,
      paddingHorizontal: 14,
    },
    marker: {
      width: 20,
      height: 20,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      borderColor: design.mutedForeground,
      borderRadius: 10,
    },
    squareMarker: {
      borderRadius: 6,
      borderCurve: 'continuous',
    },
    markerCheck: {
      transform: [{ scale: 0.8 }],
    },
    labelLine: {
      flex: 1,
      minWidth: 0,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    label: {
      flexShrink: 1,
      fontSize: design.bodySize - 1,
      fontWeight: '500',
      letterSpacing: -0.2,
      lineHeight: 20,
    },
    outcome: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    faces: {
      flexDirection: 'row',
      paddingStart: 8,
    },
    face: {
      marginStart: -8,
    },
    percentPlace: {
      minWidth: 38,
      alignItems: 'flex-end',
    },
    percent: {
      minWidth: 38,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
      lineHeight: 20,
      textAlign: 'right',
    },
  })

  return styles
}

prepareStyles(createStyles)
