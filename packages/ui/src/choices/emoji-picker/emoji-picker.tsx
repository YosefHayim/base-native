import { StyleSheet, View } from 'react-native'

import { drawFocusRing } from '../design/design'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import {
  EmojiGrid,
  EmojiGroupTabs,
  EmojiPickerBox,
  type EmojiPickerProps,
  EmojiSearch,
  EmojiToneButton,
  EmojiToneChoices,
} from './emoji-picker-parts'

export type { EmojiGroup, EmojiSkinTone } from './emoji-picker-parts'

export function EmojiPicker({ style, ...settings }: EmojiPickerProps) {
  const styles = useStyles(createStyles)

  return (
    <EmojiPickerBox
      {...settings}
      gridHeight={GRID_HEIGHT}
      style={[styles.frame, style]}
    >
      <View style={styles.top}>
        <EmojiSearch
          style={styles.search}
          focusedStyle={styles.searchFocused}
        />
        <EmojiToneButton style={styles.toneButton} emojiStyle={styles.emoji} />
      </View>

      <EmojiGrid
        style={styles.grid}
        rowStyle={styles.row}
        titleStyle={styles.title}
        cellStyle={styles.cell}
        pressedStyle={styles.pressed}
        emojiStyle={styles.emoji}
        emptyStyle={styles.empty}
      />

      <View style={styles.bottom}>
        <EmojiToneChoices
          style={styles.tabs}
          toneStyle={styles.tone}
          chosenStyle={styles.pressed}
          emojiStyle={styles.emoji}
        />
        <EmojiGroupTabs
          style={styles.tabs}
          tabStyle={styles.tab}
          markStyle={styles.tabMark}
          markFillStyle={styles.tabMarkFill}
          pictureStyle={styles.tabPicture}
          restingStyle={styles.tabResting}
        />
      </View>
    </EmojiPickerBox>
  )
}

// A title, five rows and a clear peek of the sixth.
const GRID_HEIGHT = 276

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      backgroundColor: design.card,
    },
    top: { flexDirection: 'row', gap: 8, padding: 8 },
    search: {
      flex: 1,
      minWidth: 0,
      height: design.controlHeightLarge,
      paddingHorizontal: design.fieldPaddingHorizontal,
      borderRadius: design.radiusLarge,
      borderWidth: 1,
      borderColor: design.transparent,
      backgroundColor: design.secondary,
      color: design.foreground,
      // Phones zoom into a field with smaller words than this.
      fontSize: 16,
    },
    searchFocused: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    toneButton: {
      width: design.controlHeightLarge,
      height: design.controlHeightLarge,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusLarge,
      backgroundColor: design.secondary,
    },
    grid: { height: GRID_HEIGHT },
    row: {
      position: 'absolute',
      start: 8,
      end: 8,
      flexDirection: 'row',
      alignItems: 'center',
    },
    title: {
      paddingHorizontal: 6,
      color: design.mutedForeground,
      fontSize: 12,
      fontWeight: '600',
      letterSpacing: 0.2,
    },
    cell: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusLarge,
    },
    // A pressed emoji, and the chosen skin tone.
    pressed: { backgroundColor: design.secondary },
    // An emoji is a picture, so it keeps one size at every density.
    emoji: { color: design.foreground, fontSize: 24, lineHeight: 30 },
    empty: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      alignItems: 'center',
      justifyContent: 'center',
    },
    bottom: {
      height: 49,
      paddingHorizontal: 8,
      justifyContent: 'center',
      borderTopWidth: 1,
      borderColor: design.border,
    },
    tabs: { flexDirection: 'row' },
    tabMark: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      alignItems: 'center',
      justifyContent: 'center',
    },
    tabMarkFill: {
      width: 32,
      height: 32,
      borderRadius: design.radiusLarge,
      backgroundColor: design.secondary,
    },
    tab: {
      flex: 1,
      height: 36,
      alignItems: 'center',
      justifyContent: 'center',
    },
    tabPicture: { color: design.foreground, fontSize: 18 },
    tabResting: { opacity: 0.6 },
    tone: {
      flex: 1,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusLarge,
    },
  })

  return styles
}

prepareStyles(createStyles)
