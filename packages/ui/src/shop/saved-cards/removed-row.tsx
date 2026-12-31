import { useEffect, useEffectEvent } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'

import { Button } from '../../buttons/button/button'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { useUndoHold } from '../../hooks/use-undo-hold'
import { Text } from '../../words-and-labels/text/text'

interface SavedCardsRemovedRowProps {
  words: string
  undoLabel: string
  milliseconds: number
  onUndo: () => void
  // Somebody is on the row, with a finger, the mouse or the keyboard.
  onHoldChange: (isHeld: boolean) => void
}

interface UndoTimeProps {
  milliseconds: number
  // Nothing runs out meanwhile, and after it the time starts again in full.
  isHeld: boolean
  onEnd: () => void
}

// Counts apart from the row: an app that loads its cards again can take the row
// away, and the card must still be removed.
export function UndoTime({ milliseconds, isHeld, onEnd }: UndoTimeProps) {
  const endUndo = useEffectEvent(function endUndo() {
    onEnd()
  })

  useEffect(
    function waitForUndo() {
      if (isHeld) {
        return
      }

      const timer = setTimeout(function end() {
        endUndo()
      }, milliseconds)

      return function stopWaiting() {
        clearTimeout(timer)
      }
    },
    [isHeld, milliseconds],
  )

  return null
}

// Stands where the card was. The line under it is the time that is left.
export function SavedCardsRemovedRow({
  words,
  undoLabel,
  milliseconds,
  onUndo,
  onHoldChange,
}: SavedCardsRemovedRowProps) {
  const styles = useStyles(createStyles)
  const { isHeld, holdParts } = useUndoHold()
  const isMotionReduced = useReducedMotion()
  const isRightToLeft = useRightToLeft()
  const timeLeft = useAnimatedValue(1)

  const tellHold = useEffectEvent(onHoldChange)

  useEffect(
    function holdTime() {
      if (isHeld == false) {
        return
      }

      tellHold(true)

      return function letGo() {
        tellHold(false)
      }
    },
    [isHeld],
  )

  useEffect(
    function shortenLine() {
      timeLeft.setValue(1)

      if (isHeld) {
        return
      }

      const shortening = Animated.timing(timeLeft, {
        toValue: 0,
        duration: milliseconds,
        easing: Easing.linear,
        useNativeDriver: canUseNativeDriver(),
      })

      shortening.start()

      return function stopShortening() {
        shortening.stop()
      }
    },
    [isHeld, milliseconds, timeLeft],
  )

  let lineStart = 'left'

  if (isRightToLeft) {
    lineStart = 'right'
  }

  return (
    <View {...holdParts} style={styles.row}>
      <Text style={styles.words}>{words}</Text>
      <Button
        entrance="none"
        label={undoLabel}
        size="sm"
        variant="outline"
        onPress={onUndo}
      />

      {isMotionReduced == false && (
        <Animated.View
          aria-hidden
          style={[
            styles.line,
            { transform: [{ scaleX: timeLeft }], transformOrigin: lineStart },
          ]}
        />
      )}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    row: {
      minHeight: 68,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 12,
      paddingVertical: 12,
      backgroundColor: design.accent,
    },
    words: {
      flex: 1,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: 20,
    },
    line: {
      position: 'absolute',
      bottom: 0,
      start: 0,
      end: 0,
      height: 2,
      backgroundColor: design.foreground,
    },
  })

  return styles
}

prepareStyles(createStyles)
