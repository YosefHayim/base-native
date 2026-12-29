import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'

const ROWS = [38, 46, 32, 42]
const TEXT_LINES = [88, 96, 72]

// The list with one row chosen, the divider with its grip, and the detail.
export function SplitViewCardPicture() {
  return (
    <View aria-hidden style={looks.frame}>
      <View style={looks.list}>
        {ROWS.map(function drawRow(width) {
          const isChosen = width == 46

          return (
            <View key={width} style={[looks.row, isChosen && looks.chosenRow]}>
              <View
                style={[
                  looks.rowWords,
                  { width },
                  isChosen && looks.chosenWords,
                ]}
              />
            </View>
          )
        })}
      </View>

      <View style={looks.divider}>
        <View style={looks.grip} />
      </View>

      <View style={looks.detail}>
        <View style={looks.title} />
        {TEXT_LINES.map(function drawText(width) {
          return <View key={width} style={[looks.text, { width }]} />
        })}
      </View>
    </View>
  )
}

const looks = StyleSheet.create({
  frame: {
    width: 206,
    height: 124,
    flexDirection: 'row',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: 14,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: '0 6px 18px rgba(0, 0, 0, 0.07)',
  },
  list: {
    width: 74,
    padding: 6,
    gap: 2,
  },
  row: {
    height: 25,
    justifyContent: 'center',
    paddingHorizontal: 7,
    borderRadius: 7,
  },
  chosenRow: {
    backgroundColor: design.primary,
  },
  rowWords: {
    height: 5,
    borderRadius: 3,
    backgroundColor: design.switchTrack,
  },
  chosenWords: {
    backgroundColor: design.primaryForeground,
  },
  divider: {
    width: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: design.border,
  },
  grip: {
    width: 4,
    height: 24,
    borderRadius: 2,
    backgroundColor: design.foreground,
    boxShadow: `0 0 0 3px ${design.background}`,
  },
  detail: {
    flex: 1,
    padding: 16,
    gap: 8,
  },
  title: {
    width: 58,
    height: 9,
    marginBottom: 4,
    borderRadius: 5,
    backgroundColor: design.foreground,
    opacity: 0.8,
  },
  text: {
    height: 5,
    borderRadius: 3,
    backgroundColor: design.border,
  },
})
