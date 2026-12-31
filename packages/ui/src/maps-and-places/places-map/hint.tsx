import { useEffect, useRef, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { Text } from '../../words-and-labels/text/text'

interface PlacesMapHintProps {
  words: string
}

const HINT_MILLISECONDS = 1600

// Goes away a moment after it was last asked for.
export function useShortHint() {
  const [isShown, setIsShown] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(function stopWhenGone() {
    return function stop() {
      clearTimeout(timer.current)
    }
  }, [])

  function show() {
    setIsShown(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(function hide() {
      setIsShown(false)
    }, HINT_MILLISECONDS)
  }

  return { isShown, show }
}

// Only for a finger on a screen, so a screen reader doesn't say it.
export function PlacesMapHint({ words }: PlacesMapHintProps) {
  const styles = useStyles(createStyles)

  return (
    <View aria-hidden pointerEvents="none" style={styles.cover}>
      <View style={styles.plate}>
        <Text style={styles.words}>{words}</Text>
      </View>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    cover: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    },
    plate: {
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: design.radiusPanel,
      borderCurve: 'continuous',
      backgroundColor: design.primary,
    },
    words: {
      color: design.primaryForeground,
      fontSize: 15,
      fontWeight: '600',
      textAlign: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
