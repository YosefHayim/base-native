import { useEffect, useEffectEvent, useState } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'

import { Button } from './button'
import { canUseNativeDriver } from './native-driver'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'
import { useReducedMotion } from './use-reduced-motion'
import { useRightToLeft } from './use-right-to-left'

interface SavedCardsRemovedRowProps {
  words: string
  undoLabel: string
  milliseconds: number
  onUndo: () => void
}

interface UndoTimeProps {
  milliseconds: number
  onEnd: () => void
}

// Counts apart from the row: an app that loads its cards again can take the row
// away, and the card must still be removed.
export function UndoTime({ milliseconds, onEnd }: UndoTimeProps) {
  const endUndo = useEffectEvent(function endUndo() {
    onEnd()
  })

  useEffect(
    function waitForUndo() {
      const timer = setTimeout(function end() {
        endUndo()
      }, milliseconds)

      return function stopWaiting() {
        clearTimeout(timer)
      }
    },
    [milliseconds],
  )

  return null
}

// Stands where the card was. The line under it is the time that is left.
export function SavedCardsRemovedRow({
  words,
  undoLabel,
  milliseconds,
  onUndo,
}: SavedCardsRemovedRowProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const isRightToLeft = useRightToLeft()
  const [timeLeft] = useState(function createTimeLeft() {
    return new Animated.Value(1)
  })

  useEffect(
    function shortenLine() {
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
    [milliseconds, timeLeft],
  )

  let lineStart = 'left'

  if (isRightToLeft) {
    lineStart = 'right'
  }

  return (
    <View style={looks.row}>
      <Text style={looks.words}>{words}</Text>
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
            looks.line,
            { transform: [{ scaleX: timeLeft }], transformOrigin: lineStart },
          ]}
        />
      )}
    </View>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    row: {
      minHeight: 68,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 12,
      paddingVertical: 12,
      backgroundColor: theme.accent,
    },
    words: {
      flex: 1,
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      lineHeight: 20,
    },
    line: {
      position: 'absolute',
      bottom: 0,
      start: 0,
      end: 0,
      height: 2,
      backgroundColor: theme.foreground,
    },
  })

  return looks
}

prepareLooks(describeLooks)
