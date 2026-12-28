import { StyleSheet, Text, View } from 'react-native'

import { readStageColor } from './docs-colors'
import { StartAgain } from './start-again'

export interface WalkNoteWords {
  // What helps on the screen that is open now, such as the code that works.
  hint: string
  // Null while the walk is still at its first screen.
  onStartAgain: (() => void) | null
}

export const WALK_NOTE_HEIGHT = 40

// Stands below a device and has room for two lines, so a new hint moves nothing.
// The button is there from the start, for the same reason.
export function WalkNote({ hint, onStartAgain }: WalkNoteWords) {
  const isAtStart = onStartAgain == null

  return (
    <View style={looks.note}>
      <Text
        accessibilityLiveRegion="polite"
        numberOfLines={2}
        style={looks.hint}
      >
        {hint}
      </Text>

      <View inert={isAtStart} style={isAtStart && looks.resting}>
        <StartAgain
          onPress={function startAgain() {
            onStartAgain?.()
          }}
        />
      </View>
    </View>
  )
}

const looks = StyleSheet.create({
  note: {
    maxWidth: '100%',
    height: WALK_NOTE_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  hint: {
    maxWidth: 420,
    flexShrink: 1,
    color: readStageColor('stageWords'),
    fontSize: 13,
    lineHeight: 20,
  },
  resting: {
    opacity: 0.45,
  },
})
