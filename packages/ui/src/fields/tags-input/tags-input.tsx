import { StyleSheet } from 'react-native'

import { drawFocusRing } from '../design/design'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import {
  Tags,
  TagsBox,
  TagsCaption,
  TagsField,
  type TagsInputProps,
  TagsMessage,
  TagsTyping,
} from './tags-input-parts'

export { addTypedTags, isBackspaceHeld } from './tags-input-parts'

export function TagsInput(settings: TagsInputProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <TagsBox settings={settings} style={[styles.frame, settings.style]}>
      <TagsCaption style={styles.caption} />

      <TagsField
        style={styles.field}
        focusedStyle={styles.fieldFocused}
        invalidStyle={styles.fieldInvalid}
        disabledStyle={styles.fieldDisabled}
      >
        <Tags
          style={styles.tag}
          markedStyle={styles.markedTag}
          wordsStyle={styles.tagWords}
          markedWordsStyle={styles.markedTagWords}
          removeStyle={styles.remove}
          removePressedStyle={styles.removePressed}
          crossColor={design.mutedForeground}
          markedCrossColor={design.primaryForeground}
        />
        <TagsTyping style={styles.words} />
      </TagsField>

      <TagsMessage style={styles.message} />
    </TagsBox>
  )
}

const FIELD_INSET = 4
const BORDER_WIDTH = 1

function createStyles(design: Design) {
  const tagHeight = design.controlHeight - (FIELD_INSET + BORDER_WIDTH) * 2
  const tagCorner = Math.max(design.radiusMedium - FIELD_INSET, 0)

  const styles = StyleSheet.create({
    frame: {
      width: '100%',
    },
    caption: {
      marginBottom: design.captionGap,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    field: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: FIELD_INSET,
      minHeight: design.controlHeight,
      padding: FIELD_INSET,
      borderWidth: BORDER_WIDTH,
      borderColor: design.input,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    fieldFocused: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    fieldInvalid: {
      borderColor: design.destructive,
    },
    fieldDisabled: {
      opacity: design.disabledOpacity,
    },
    words: {
      flexGrow: 1,
      flexShrink: 1,
      minWidth: 0,
      height: tagHeight,
      paddingVertical: 0,
      paddingHorizontal: design.fieldPaddingHorizontal - FIELD_INSET,
      color: design.foreground,
      fontSize: design.labelSize,
      // The ring around the whole field replaces the browser's own outline.
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    tag: {
      flexDirection: 'row',
      alignItems: 'center',
      maxWidth: '100%',
      height: tagHeight,
      paddingStart: design.buttonPaddingExtraSmall,
      borderRadius: tagCorner,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    markedTag: {
      backgroundColor: design.primary,
    },
    tagWords: {
      flexShrink: 1,
      color: design.secondaryForeground,
      fontSize: design.labelSize,
    },
    markedTagWords: {
      color: design.primaryForeground,
    },
    remove: {
      alignItems: 'center',
      justifyContent: 'center',
      width: tagHeight,
      height: tagHeight,
      borderRadius: tagCorner,
    },
    removePressed: {
      backgroundColor: design.secondaryPressed,
    },
    message: {
      marginTop: design.captionGap,
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
  })

  return styles
}

prepareStyles(createStyles)
