import { StyleSheet, View } from 'react-native'

import { drawFocusRing } from '../design/design'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import {
  type SearchBarProps,
  SearchBox,
  SearchCancelButton,
  SearchClearButton,
  SearchInput,
  SearchMark,
} from './search-bar-parts'

export { isCancelKey, type SearchBarSize } from './search-bar-parts'

export function SearchBar(settings: SearchBarProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const sizeStyles = {
    sm: styles.fieldSmall,
    md: styles.fieldMedium,
    lg: styles.fieldLarge,
  }

  return (
    <SearchBox
      settings={settings}
      style={[styles.bar, settings.disabled && styles.disabled, settings.style]}
    >
      <View style={styles.fieldSlot}>
        <SearchInput
          style={[styles.field, sizeStyles[settings.size ?? 'md']]}
          focusedStyle={styles.fieldFocused}
        />
        <SearchMark
          style={styles.mark}
          color={design.mutedForeground}
          size={MARK_SIZE}
        />
        <SearchClearButton
          style={styles.clear}
          plateStyle={styles.clearPlate}
        />
      </View>

      <SearchCancelButton
        slotStyle={styles.cancelSlot}
        laneStyle={styles.cancelLane}
        roomStyle={styles.cancelRoom}
        style={styles.cancel}
        wordsStyle={styles.cancelLabel}
      />
    </SearchBox>
  )
}

const MARK_SIZE = 16
const CLEAR_PLATE_SIZE = 18
const CANCEL_LANE_WIDTH = 240
const FOCUS_OUTLINE_ROOM = 4

function createStyles(design: Design) {
  const markRoom = design.fieldPaddingHorizontal + MARK_SIZE + design.actionGap
  const clearRoom = design.fieldPaddingHorizontal * 2 + CLEAR_PLATE_SIZE

  const styles = StyleSheet.create({
    bar: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    fieldSlot: {
      flex: 1,
      justifyContent: 'center',
    },
    field: {
      width: '100%',
      paddingVertical: 0,
      paddingStart: markRoom,
      paddingEnd: clearRoom,
      borderWidth: 1,
      borderColor: design.transparent,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
      color: design.foreground,
      // The ring below replaces the browser's own focus outline.
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    fieldSmall: {
      height: design.controlHeightSmall,
      fontSize: design.labelSize,
    },
    fieldMedium: {
      height: design.controlHeight,
      fontSize: design.labelSize,
    },
    fieldLarge: {
      height: design.controlHeightLarge,
      fontSize: design.bodySize,
    },
    fieldFocused: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    mark: {
      position: 'absolute',
      start: design.fieldPaddingHorizontal,
    },
    clear: {
      position: 'absolute',
      end: 0,
      top: 0,
      bottom: 0,
      justifyContent: 'center',
      paddingHorizontal: design.fieldPaddingHorizontal,
      borderRadius: design.radiusLarge,
    },
    clearPlate: {
      alignItems: 'center',
      justifyContent: 'center',
      width: CLEAR_PLATE_SIZE,
      height: CLEAR_PLATE_SIZE,
      borderRadius: CLEAR_PLATE_SIZE / 2,
      backgroundColor: design.mutedForeground,
    },
    cancelSlot: {
      alignSelf: 'stretch',
      overflow: 'hidden',
    },
    // Wider than the slot, so the word keeps its full width while it slides in.
    cancelLane: {
      position: 'absolute',
      start: 0,
      top: 0,
      bottom: 0,
      flexDirection: 'row',
      width: CANCEL_LANE_WIDTH,
    },
    // The slot cuts off what is outside it, so this leaves room for the outline
    // that a browser draws around a focused button.
    cancelRoom: {
      paddingVertical: FOCUS_OUTLINE_ROOM,
      paddingStart: design.fieldPaddingHorizontal,
      paddingEnd: FOCUS_OUTLINE_ROOM,
    },
    cancel: {
      flexGrow: 1,
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
    },
    cancelLabel: {
      color: design.primaryInk,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return styles
}

prepareStyles(createStyles)
