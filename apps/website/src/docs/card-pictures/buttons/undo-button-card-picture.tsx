import { StyleSheet, Text, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { design } from 'touchmade/design'
import { UndoButton } from 'touchmade/undo-button'

import copy from '@/copy/undo-button.json'

// The button before the press, and a still picture of it with three seconds left.
export function UndoButtonCardPicture() {
  return (
    <View style={styles.pair}>
      <UndoButton label={copy.sampleLabel} onCommit={doNothing} />

      <View style={styles.counting}>
        <View style={styles.line}>
          <Svg fill="none" height={36} viewBox="0 0 140 36" width={140}>
            <Path
              d="M25 1H8a7 7 0 0 0-7 7v20a7 7 0 0 0 7 7h124a7 7 0 0 0 7-7V8a7 7 0 0 0-7-7h-17"
              stroke={design.primaryInk}
              strokeLinecap="round"
              strokeWidth={2}
            />
          </Svg>
        </View>

        <Text style={styles.word}>{copy.undo}</Text>
        <Text style={[styles.word, styles.seconds]}>{copy.sampleSeconds}</Text>
      </View>
    </View>
  )
}

function doNothing() {}

const styles = StyleSheet.create({
  pair: {
    width: 140,
    gap: 12,
  },
  counting: {
    height: 36,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: 8,
  },
  line: {
    position: 'absolute',
    top: -1,
    start: -1,
  },
  word: {
    color: design.foreground,
    fontSize: 14,
    fontWeight: '500',
  },
  seconds: {
    color: design.mutedForeground,
  },
})
