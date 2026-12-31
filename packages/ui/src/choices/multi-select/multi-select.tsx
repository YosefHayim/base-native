import { StyleSheet, View } from 'react-native'

import { drawFocusRing } from '../../design/design/design'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { ChevronDownIcon } from '../../icons/single/chevron-down-glyph'
import {
  MultiSelectBox,
  MultiSelectCaption,
  MultiSelectChips,
  MultiSelectHint,
  MultiSelectList,
  type MultiSelectProps,
  MultiSelectRoot,
} from './parts'

export function MultiSelect({ style, ...settings }: MultiSelectProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <MultiSelectRoot {...settings} style={[styles.frame, style]}>
      <MultiSelectCaption style={styles.caption} />

      {/* The button lies under the chips, so that each chip has its own. */}
      <MultiSelectBox
        boxStyle={styles.field}
        openStyle={styles.fieldOpen}
        invalidStyle={styles.fieldInvalid}
        disabledStyle={styles.fieldDisabled}
        buttonStyle={styles.button}
      >
        <MultiSelectHint placeStyle={styles.hintPlace} style={styles.hint} />
        <MultiSelectChips />

        <View pointerEvents="none">
          <ChevronDownIcon color={design.mutedForeground} width={16} />
        </View>
      </MultiSelectBox>

      <MultiSelectList leastWidth={LEAST_LIST_WIDTH} />
    </MultiSelectRoot>
  )
}

const FIELD_INSET = 4
const LEAST_LIST_WIDTH = 220

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      width: '100%',
      gap: design.captionGap,
    },
    caption: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    field: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
      height: design.controlHeight,
      paddingStart: FIELD_INSET,
      paddingEnd: design.fieldPaddingHorizontal,
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    fieldOpen: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    fieldInvalid: {
      borderColor: design.destructive,
    },
    fieldDisabled: {
      opacity: design.disabledOpacity,
    },
    button: {
      ...StyleSheet.absoluteFill,
      borderRadius: design.radiusMedium,
    },
    hintPlace: {
      flexGrow: 1,
      flexShrink: 1,
      paddingStart: design.fieldPaddingHorizontal - FIELD_INSET,
    },
    hint: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
  })

  return styles
}

prepareStyles(createStyles)
