import { StyleSheet, Text, View } from 'react-native'

import { readStageColor } from '@/docs/theme/docs-colors'
import { StartAgain } from './start-again'

export interface WalkNoteWords {
  // What helps on the screen that is open now, such as the code that works.
  hint: string
  // Null while the walk is still at its first screen.
  onStartAgain: (() => void) | null
}

interface WalkNoteProps extends WalkNoteWords {
  // Two phones beside each other leave little room for each note.
  isNarrow?: boolean
}

export const WALK_NOTE_HEIGHT = 42

// Stands below a device and has room for every hint, so a new one moves nothing.
// The button is there from the start, for the same reason.
export function WalkNote({
  hint,
  onStartAgain,
  isNarrow = false,
}: WalkNoteProps) {
  const isAtStart = onStartAgain == null
  let mostLines = 2

  if (isNarrow) {
    mostLines = 3
  }

  return (
    // Belongs to the page, also when its phone runs right to left.
    <View dir="ltr" style={styles.note}>
      <Text
        accessibilityLiveRegion="polite"
        numberOfLines={mostLines}
        style={[styles.hint, isNarrow && styles.smallHint]}
      >
        {hint}
      </Text>

      <View inert={isAtStart} style={isAtStart && styles.resting}>
        <StartAgain
          hidesWords={isNarrow}
          onPress={function startAgain() {
            onStartAgain?.()
          }}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  note: {
    width: '100%',
    maxWidth: 440,
    height: WALK_NOTE_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  // Takes all the room, so the button keeps its place beside a shorter hint.
  hint: {
    flex: 1,
    color: readStageColor('stageWords'),
    fontSize: 13,
    lineHeight: 20,
  },
  smallHint: {
    fontSize: 12,
    lineHeight: 14,
  },
  resting: {
    opacity: 0.45,
  },
})
