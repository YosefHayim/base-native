import { type ComponentRef, useEffect, useId, useRef } from 'react'
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native'
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { Text } from '../../words-and-labels/text/text'
import type { Memory } from './list'

interface MemoryNoteProps {
  memory: Memory
  isTurned: boolean
  isOpen: boolean
  isArriving: boolean
  shouldFocus: boolean
  turnDelay: number
  pausedLabel: string
  newLabel: string
  unsavedLabel: string
  isUnsaved: boolean
  onFocusTaken: () => void
  onPress: (id: string) => void
}

const TURN_MILLISECONDS = 420
const ARRIVE_MILLISECONDS = 520

export function MemoryNote({
  memory,
  isTurned,
  isOpen,
  isArriving,
  shouldFocus,
  turnDelay,
  pausedLabel,
  newLabel,
  unsavedLabel,
  isUnsaved,
  onFocusTaken,
  onPress,
}: MemoryNoteProps) {
  const styles = useStyles(describeNoteLooks)
  const timeScale = useTimeScale()
  const noteRef = useRef<ComponentRef<typeof View>>(null)
  const turn = useAnimatedValue(Number(isTurned))
  const arrival = useAnimatedValue(Number(isArriving == false))

  useEffect(
    function turnNote() {
      const turning = Animated.timing(turn, {
        toValue: Number(isTurned),
        duration: TURN_MILLISECONDS * timeScale,
        delay: turnDelay * timeScale,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      turning.start()
    },
    [isTurned, turn, turnDelay, timeScale],
  )

  useEffect(
    function slideIn() {
      const sliding = Animated.timing(arrival, {
        toValue: 1,
        duration: ARRIVE_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      sliding.start()
    },
    [arrival, timeScale],
  )

  useEffect(
    function takeFocusBack() {
      if (shouldFocus) {
        noteRef.current?.focus()
        onFocusTaken()
      }
    },
    [shouldFocus, onFocusTaken],
  )

  function handlePress() {
    onPress(memory.id)
  }

  const slide = arrival.interpolate({
    inputRange: [0, 1],
    outputRange: [-18, 0],
  })
  const arrivalStyle = { opacity: arrival, transform: [{ translateY: slide }] }

  const spokenParts = [memory.text, memory.source]

  if (memory.state == 'new') {
    spokenParts.unshift(newLabel)
  }

  // A note that faces the wall keeps its words to itself until it is opened.
  if (isTurned) {
    spokenParts.splice(0, spokenParts.length, pausedLabel, memory.source)
  }

  if (isUnsaved) {
    spokenParts.unshift(unsavedLabel)
  }

  return (
    <Animated.View role="listitem" style={[styles.place, arrivalStyle]}>
      {isOpen && <View style={styles.gap} />}

      <Pressable
        accessibilityLabel={spokenParts.join('. ')}
        accessibilityRole="button"
        aria-expanded={isOpen}
        onPress={handlePress}
        ref={noteRef}
        style={[styles.press, isOpen && styles.away]}
      >
        <Animated.View
          aria-hidden
          style={[styles.paper, describeTurn(turn, 'front')]}
        >
          <PaperLight />

          {memory.state == 'new' && (
            <View style={styles.newMark}>
              <View style={styles.newDot} />
              <Text style={styles.newWord}>{newLabel}</Text>
            </View>
          )}

          <Text style={styles.words}>{memory.text}</Text>
          <Text style={styles.source}>{memory.source}</Text>
          {isUnsaved && <Text style={styles.newWord}>{unsavedLabel}</Text>}
        </Animated.View>

        <Animated.View
          aria-hidden
          style={[styles.paper, styles.back, describeTurn(turn, 'back')]}
        >
          <View style={styles.pauseSign}>
            <View style={styles.pauseBar} />
            <View style={styles.pauseBar} />
          </View>
          <Text style={styles.source}>{pausedLabel}</Text>
          {isUnsaved && <Text style={styles.newWord}>{unsavedLabel}</Text>}
        </Animated.View>
      </Pressable>
    </Animated.View>
  )
}

export function PaperLight() {
  const design = useDesign()
  const gradientId = useId()

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg height="100%" width="100%">
        <Defs>
          <LinearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
            <Stop
              offset="0"
              stopColor={design.foreground}
              stopOpacity={0.025}
            />
            <Stop
              offset="1"
              stopColor={design.foreground}
              stopOpacity={0.065}
            />
          </LinearGradient>
        </Defs>
        <Rect fill={`url(#${gradientId})`} height="100%" width="100%" />
      </Svg>
    </View>
  )
}

// A side goes out of sight at the moment the note stands on its edge.
function describeTurn(turn: Animated.Value, side: 'front' | 'back') {
  if (side == 'front') {
    const opacity = turn.interpolate({
      inputRange: [0, 0.5, 0.5001, 1],
      outputRange: [1, 1, 0, 0],
    })
    const scaleX = turn.interpolate({
      inputRange: [0, 0.5, 1],
      outputRange: [1, 0.02, 0.02],
    })

    return { opacity, transform: [{ scaleX }] }
  }

  const opacity = turn.interpolate({
    inputRange: [0, 0.5, 0.5001, 1],
    outputRange: [0, 0, 1, 1],
  })
  const scaleX = turn.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.02, 0.02, 1],
  })

  return { opacity, transform: [{ scaleX }] }
}

function describeNoteLooks(design: Design) {
  const styles = StyleSheet.create({
    place: {
      flex: 1,
    },
    press: {
      flexGrow: 1,
      borderRadius: design.radiusMedium / 2,
    },
    away: {
      opacity: 0,
    },
    gap: {
      position: 'absolute',
      top: 8,
      bottom: 0,
      start: 0,
      end: 0,
      borderWidth: 1,
      borderBottomWidth: 0,
      borderStyle: 'dashed',
      borderColor: design.border,
      borderTopStartRadius: design.radiusMedium / 2,
      borderTopEndRadius: design.radiusMedium / 2,
    },
    paper: {
      flexGrow: 1,
      minHeight: 92,
      justifyContent: 'space-between',
      gap: 10,
      paddingTop: 12,
      paddingBottom: 10,
      paddingHorizontal: 12,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderTopStartRadius: design.radiusMedium / 2,
      borderTopEndRadius: design.radiusMedium / 2,
      borderBottomStartRadius: 1,
      borderBottomEndRadius: 1,
      backgroundColor: design.card,
      boxShadow:
        '0 1px 2px rgba(0, 0, 0, 0.08), 0 6px 10px rgba(0, 0, 0, 0.06)',
    },
    back: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      backgroundColor: design.secondary,
    },
    pauseSign: {
      flexDirection: 'row',
      gap: 4,
    },
    pauseBar: {
      width: 3,
      height: 14,
      borderRadius: 1.5,
      backgroundColor: design.mutedForeground,
    },
    newMark: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    newDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: design.primary,
    },
    newWord: {
      color: design.primaryInk,
      fontSize: 11,
      fontWeight: '600',
    },
    words: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '500',
      letterSpacing: -0.2,
      lineHeight: 20,
    },
    source: {
      color: design.mutedForeground,
      fontSize: 11,
      lineHeight: 15,
    },
  })

  return styles
}

prepareStyles(describeNoteLooks)
