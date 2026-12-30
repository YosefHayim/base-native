import { StyleSheet } from 'react-native'

import { drawFocusRing } from '../design/design'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import {
  EditableBox,
  EditableField,
  EditableFrame,
  EditableMark,
  EditableReason,
  type EditableTextProps,
} from './editable-text-parts'

export type { EditableTextWords } from './editable-text-words'

export function EditableText(settings: EditableTextProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <EditableBox settings={settings} style={[styles.outside, settings.style]}>
      <EditableFrame
        style={styles.frame}
        editingStyle={styles.frameEditing}
        refusedStyle={styles.frameRefused}
        disabledStyle={styles.disabled}
      >
        <EditableField
          style={styles.textSpace}
          lettersStyle={styles.letters}
          unseenStyle={styles.unseen}
          fieldStyle={styles.field}
          savingStyle={styles.fieldSaving}
        />
        <EditableMark style={styles.mark} penColor={design.mutedForeground} />
      </EditableFrame>

      <EditableReason style={styles.reason} />
    </EditableBox>
  )
}

const FRAME_REACH = 6

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
    },
    // The frame reaches out of its place, so the text lines up with others.
    frame: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: design.actionGap,
      marginHorizontal: -FRAME_REACH - 1,
      paddingHorizontal: FRAME_REACH,
      borderWidth: 1,
      borderColor: design.transparent,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
    },
    frameEditing: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    frameRefused: {
      borderColor: design.destructive,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    textSpace: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 0,
      minWidth: 0,
    },
    letters: {
      margin: 0,
      paddingHorizontal: 0,
      paddingVertical: 4,
      color: design.foreground,
      fontSize: design.labelSize,
      includeFontPadding: false,
      textAlignVertical: 'top',
    },
    unseen: {
      opacity: 0,
    },
    field: {
      ...StyleSheet.absoluteFill,
      overflow: 'hidden',
      // The ring around the frame replaces the browser's own outline.
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    fieldSaving: {
      color: design.mutedForeground,
    },
    mark: {
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'center',
      width: 16,
      height: 16,
    },
    reason: {
      marginTop: design.captionGap,
      color: design.destructiveInk,
      fontSize: design.labelSize,
    },
  })

  return styles
}

prepareStyles(createStyles)
