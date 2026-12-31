import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import type { Design } from '../design/design/design'
import { TOUCH_SIDE } from '../design/design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import { useMarkerChoices } from '../hooks/use-marker-choices'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { MovingMarker } from '../motion/moving-marker'
import { Text } from '../words-and-labels/text/text'

export interface ScreenChoice {
  id: string
  label: string
  count?: number | undefined
}

interface ScreenChoicesProps {
  // Only heard, with a screen reader.
  label: string
  choices: readonly ScreenChoice[]
  chosenId: string
  onChoose: (choiceId: string) => void
}

// One of a few, in one row. A long row scrolls to the side, out of the edges
// of the phone.
export function ScreenChoices({
  label,
  choices,
  chosenId,
  onChoose,
}: ScreenChoicesProps) {
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  const marker = useMarkerChoices({ value: chosenId, onChoose })

  function showChoice({ id, label: choiceLabel, count }: ScreenChoice) {
    const { onLayout, onPress, onPressIn, onPressOut } =
      marker.readChoiceEvents(id)
    let words = choiceLabel

    if (count != null && count > 0) {
      words = `${choiceLabel} ${count}`
    }

    return (
      <Pressable
        accessibilityLabel={words}
        accessibilityRole="radio"
        aria-checked={id == chosenId}
        key={id}
        style={styles.choice}
        onLayout={onLayout}
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
      >
        {/* The marker comes once it is measured. Until then the words of the
            chosen one would stand on nothing. */}
        {id == marker.shownValue && marker.goal == null && (
          <View style={[styles.markerRoom, styles.marker, styles.firstPlate]} />
        )}
        <Text
          style={[styles.words, id == marker.shownValue && styles.wordsChosen]}
        >
          {words}
        </Text>
      </Pressable>
    )
  }

  // The other direction puts every choice in a new place, and a browser only
  // reports a new size. Drawn anew, they are all measured again.
  return (
    <ScrollView
      contentContainerStyle={styles.content}
      horizontal={true}
      key={String(isRightToLeft)}
      showsHorizontalScrollIndicator={false}
      style={styles.strip}
    >
      <View
        accessibilityLabel={label}
        accessibilityRole="radiogroup"
        style={styles.choices}
      >
        {marker.goal != null && (
          <View style={styles.markerRoom}>
            <MovingMarker
              goal={marker.goal}
              radius={PLATE_HEIGHT / 2}
              raised={false}
              style={styles.marker}
              thickness={PLATE_HEIGHT}
              onMove={marker.followMarker}
            />
          </View>
        )}

        {choices.map(showChoice)}
      </View>
    </ScrollView>
  )
}

const PLATE_HEIGHT = 34
const SIDE_GAP = 24

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    // Reaches both edges of the phone, so a long row slides out of sight there.
    strip: {
      flexGrow: 0,
      marginHorizontal: -SIDE_GAP,
    },
    content: {
      flexGrow: 1,
      paddingHorizontal: SIDE_GAP,
    },
    choices: {
      height: TOUCH_SIDE,
      flexDirection: 'row',
      gap: 2,
    },
    markerRoom: {
      position: 'absolute',
      top: (TOUCH_SIDE - PLATE_HEIGHT) / 2,
      bottom: (TOUCH_SIDE - PLATE_HEIGHT) / 2,
      start: 0,
      end: 0,
    },
    marker: {
      backgroundColor: design.primary,
    },
    firstPlate: {
      borderRadius: PLATE_HEIGHT / 2,
    },
    choice: {
      minWidth: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 14,
      ...drawInsideRing(TOUCH_SIDE / 2, 2),
    },
    words: {
      color: design.mutedForeground,
      fontSize: 14,
      fontWeight: '600',
      lineHeight: 18,
      fontVariant: ['tabular-nums'],
    },
    wordsChosen: {
      color: design.primaryForeground,
    },
  })

  return styles
}

prepareStyles(createStyles)
