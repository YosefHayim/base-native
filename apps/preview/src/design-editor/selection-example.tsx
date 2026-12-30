import { useState } from 'react'
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import type { Design, SelectionMotion } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'
import { useTimeScale } from 'touchmade/use-reduced-motion'

import copy from '@/copy/design-editor.json'

interface SelectionExampleProps {
  selection: SelectionMotion
}

const CHOICE_WIDTH = 60
const TRACK_PADDING = 3

// A small row to press, so the chosen movement can be seen next to its name.
export function SelectionExample({ selection }: SelectionExampleProps) {
  const styles = useStyles(createStyles)
  const timeScale = useTimeScale()
  const [chosenPlace, setChosenPlace] = useState(0)
  const [edges] = useState(function createEdges() {
    return {
      left: new Animated.Value(0),
      right: new Animated.Value(CHOICE_WIDTH),
    }
  })

  function moveTo(place: number) {
    const { leftTime, rightTime } = pickEdgeTimes({
      selection,
      isMovingRight: place > chosenPlace,
    })

    setChosenPlace(place)

    Animated.parallel([
      Animated.timing(edges.left, {
        toValue: place * CHOICE_WIDTH,
        duration: leftTime * timeScale,
        easing: glide,
        useNativeDriver: false,
      }),
      Animated.timing(edges.right, {
        toValue: (place + 1) * CHOICE_WIDTH,
        duration: rightTime * timeScale,
        easing: glide,
        useNativeDriver: false,
      }),
    ]).start()
  }

  const markerWidth = Animated.subtract(edges.right, edges.left)

  return (
    <View aria-label={copy.selectionExample} role="group" style={styles.track}>
      <Animated.View
        style={[styles.marker, { left: edges.left, width: markerWidth }]}
      />

      {copy.selectionExampleChoices.map(function showChoice(name, place) {
        const isChosen = place == chosenPlace

        function handlePress() {
          moveTo(place)
        }

        return (
          <Pressable
            accessibilityRole="button"
            aria-pressed={isChosen}
            key={name}
            style={styles.choice}
            onPress={handlePress}
          >
            <Text style={[styles.name, isChosen && styles.chosenName]}>
              {name}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

const glide = Easing.bezier(0.2, 0.8, 0.2, 1)

interface EdgeMove {
  selection: SelectionMotion
  isMovingRight: boolean
}

// Liquid: the front edge runs ahead and the back edge follows, so the marker
// stretches on its way. Classic: both edges go together.
function pickEdgeTimes({ selection, isMovingRight }: EdgeMove) {
  if (selection == 'classic') {
    return { leftTime: 220, rightTime: 220 }
  }

  if (isMovingRight) {
    return { leftTime: 620, rightTime: 280 }
  }

  return { leftTime: 280, rightTime: 620 }
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    track: {
      flexDirection: 'row',
      alignSelf: 'flex-start',
      padding: TRACK_PADDING,
      borderRadius: design.radiusMedium,
      backgroundColor: design.secondary,
    },
    // The row inside the padding starts at zero for the marker too.
    marker: {
      position: 'absolute',
      top: TRACK_PADDING,
      bottom: TRACK_PADDING,
      marginLeft: TRACK_PADDING,
      borderRadius: Math.max(design.radiusMedium - TRACK_PADDING, 0),
      backgroundColor: design.background,
    },
    choice: {
      width: CHOICE_WIDTH,
      height: 28,
      alignItems: 'center',
      justifyContent: 'center',
    },
    name: {
      color: design.mutedForeground,
      fontSize: 13,
      fontWeight: '500',
    },
    chosenName: {
      color: design.foreground,
    },
  })

  return styles
}

prepareStyles(createStyles)
