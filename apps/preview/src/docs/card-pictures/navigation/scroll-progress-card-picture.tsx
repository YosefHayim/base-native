import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'

// Each section has its piece of the line, as long as its text.
const PIECES = [
  { width: 34, read: 34 },
  { width: 74, read: 46 },
  { width: 48, read: 0 },
  { width: 35, read: 0 },
]
const TEXT_LINES = [168, 200, 188, 120]

// Someone in the middle of the second section.
export function ScrollProgressCardPicture() {
  return (
    <View aria-hidden style={styles.frame}>
      <View style={styles.line}>
        {PIECES.map(function drawPiece({ width, read }) {
          const isCurrent = read > 0 && read < width

          return (
            <View
              key={width}
              style={[styles.piece, isCurrent && styles.current, { width }]}
            >
              <View style={[styles.read, { width: read }]} />
            </View>
          )
        })}
      </View>

      <View style={styles.heading} />
      {TEXT_LINES.map(function drawText(width) {
        return <View key={width} style={[styles.text, { width }]} />
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  frame: {
    width: 200,
    gap: 9,
  },
  line: {
    height: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginBottom: 12,
  },
  piece: {
    height: 4,
    overflow: 'hidden',
    borderRadius: 2,
    backgroundColor: design.border,
  },
  current: {
    height: 8,
    borderRadius: 4,
  },
  read: {
    height: '100%',
    backgroundColor: design.primary,
  },
  heading: {
    width: 86,
    height: 10,
    marginBottom: 3,
    borderRadius: 5,
    backgroundColor: design.foreground,
    opacity: 0.8,
  },
  text: {
    height: 6,
    borderRadius: 3,
    backgroundColor: design.border,
  },
})
