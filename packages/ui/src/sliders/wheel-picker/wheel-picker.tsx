import { StyleSheet } from 'react-native'

import { Button } from '../buttons/button'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import {
  type WheelPickerAction,
  WheelPickerLanes,
  type WheelPickerProps,
  WheelPickerRoot,
  WheelPickerToolbar,
} from './wheel-picker-parts'

export {
  pickWheelRest,
  type WheelChoice,
  type WheelColumn,
} from './wheel-picker-choices'
export type { WheelPickerWords } from './wheel-picker-words'

export function WheelPicker(settings: WheelPickerProps) {
  const styles = useStyles(createStyles)

  function showCancel(cancel: WheelPickerAction) {
    return <Button {...cancel} entrance="none" size="sm" variant="outline" />
  }

  function showConfirm(confirm: WheelPickerAction) {
    return <Button {...confirm} entrance="none" size="sm" variant="primary" />
  }

  return (
    <WheelPickerRoot {...settings} panelStyle={styles.panel}>
      <WheelPickerToolbar
        cancelButton={showCancel}
        confirmButton={showConfirm}
        endStyle={styles.slotEnd}
        oneLineFrom={ONE_LINE_TOOLBAR}
        startStyle={styles.slotStart}
        style={styles.toolbar}
        titleLineStyle={styles.titleLine}
        titleStyle={styles.title}
      />

      <WheelPickerLanes
        choiceHeight={styles.choiceLabel.height}
        looks={{
          lane: styles.lane,
          shortLane: styles.laneShort,
          wideLane: styles.laneWide,
          band: styles.restBand,
          stack: styles.stack,
          choice: styles.choiceLabel,
          restingChoice: styles.choiceResting,
          nearChoice: styles.choiceNear,
          farChoice: styles.choiceFar,
        }}
        style={styles.lanes}
      />
    </WheelPickerRoot>
  )
}

// Five slots keep the resting choice in the middle.
const VISIBLE_CHOICE_COUNT = 5
const CENTER_SLOT = 2
const TOOLBAR_SLOT = 80
// In less room the title stands on its own line above the buttons.
const ONE_LINE_TOOLBAR = 340
const FAR_CHOICE_OPACITY = 0.45

function createStyles(design: Design) {
  const choiceHeight = design.controlHeight
  const centerOffset = choiceHeight * CENTER_SLOT

  const styles = StyleSheet.create({
    panel: {
      alignSelf: 'stretch',
      backgroundColor: design.background,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      borderWidth: 1,
      overflow: 'hidden',
      width: '100%',
    },
    toolbar: {
      alignItems: 'center',
      borderBottomColor: design.border,
      borderBottomWidth: 1,
      flexDirection: 'row',
      gap: design.actionGap,
      justifyContent: 'space-between',
      paddingHorizontal: design.buttonPaddingSmall,
      paddingVertical: design.actionGap,
    },
    slotStart: {
      alignItems: 'flex-start',
      minWidth: TOOLBAR_SLOT,
    },
    slotEnd: {
      alignItems: 'flex-end',
      minWidth: TOOLBAR_SLOT,
    },
    title: {
      color: design.foreground,
      flex: 1,
      fontSize: design.labelSize,
      fontWeight: '600',
      textAlign: 'center',
    },
    titleLine: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
      paddingHorizontal: design.buttonPaddingSmall,
      paddingTop: design.buttonPaddingSmall,
      textAlign: 'center',
    },
    lanes: {
      flexDirection: 'row',
      gap: design.actionGap,
      paddingBottom: design.dialogGap,
      paddingHorizontal: design.buttonPaddingHorizontal,
      paddingTop: design.actionGap,
    },
    lane: {
      flexBasis: 0,
      flexShrink: 1,
      height: choiceHeight * VISIBLE_CHOICE_COUNT,
      overflow: 'hidden',
    },
    // A column of numbers.
    laneShort: {
      flexGrow: 1,
    },
    // A column of words.
    laneWide: {
      flexGrow: 2,
    },
    // The band behind the chosen row.
    restBand: {
      backgroundColor: design.secondary,
      borderBottomWidth: 1,
      borderColor: design.border,
      borderTopWidth: 1,
      height: choiceHeight,
      left: 0,
      position: 'absolute',
      right: 0,
      top: centerOffset,
    },
    stack: {
      paddingTop: centerOffset,
    },
    choiceLabel: {
      fontSize: design.labelSize,
      height: choiceHeight,
      lineHeight: choiceHeight,
      paddingHorizontal: design.captionGap,
      textAlign: 'center',
    },
    choiceResting: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
    },
    choiceNear: {
      color: design.mutedForeground,
    },
    choiceFar: {
      color: design.mutedForeground,
      opacity: FAR_CHOICE_OPACITY,
    },
  })

  return styles
}

prepareStyles(createStyles)
