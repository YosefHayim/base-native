import type { RefObject } from 'react'
import {
  Platform,
  ScrollView,
  StyleSheet,
  type TextInputInstance,
  type TextInputKeyPressEvent,
  type TextInputProps,
  type TextInputSelectionChangeEvent,
  useWindowDimensions,
  View,
} from 'react-native'
import type { Design } from '../../design/design/design'
import { TOUCH_SIDE } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { ZERO_WIDTH_SPACE } from '../../words-and-labels/characters'
import { Text, TextInput } from '../../words-and-labels/text/text'
import { listPieces, type MentionMessage } from './rules'

// React Native's styles leave out caretColor. React Native Web gives it to the
// browser, so the cursor stays seen while the words are see-through.
declare module 'react-native' {
  interface TextStyle {
    caretColor?: string
  }
}

interface MentionFieldProps {
  message: MentionMessage
  // Set for one moment, when the cursor has to stand somewhere else.
  caret: number | null
  fieldRef: RefObject<TextInputInstance | null>
  label: string
  placeholder: string
  maxLines: number
  disabled: boolean
  activePersonId: string | undefined
  onBlur: () => void
  onCaretChange: (caret: number) => void
  onChangeText: (text: string) => void
  onFocus: () => void
  onKeyPress: (event: TextInputKeyPressEvent) => void
}

export function MentionField({
  message,
  caret,
  fieldRef,
  label,
  placeholder,
  maxLines,
  disabled,
  activePersonId,
  onBlur,
  onCaretChange,
  onChangeText,
  onFocus,
  onKeyPress,
}: MentionFieldProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const { fontScale } = useWindowDimensions()
  const lineHeight = readLineHeight(design) * fontScale
  const maxHeight = maxLines * lineHeight + readLinePadding(design) * 2

  function followCaret(event: TextInputSelectionChangeEvent) {
    onCaretChange(event.nativeEvent.selection.end)
  }

  let caretPlace: TextInputProps = {}

  if (caret != null) {
    caretPlace = { selection: { start: caret, end: caret } }
  }

  const fieldProps: TextInputProps = {
    ...caretPlace,
    accessibilityLabel: label,
    'aria-disabled': disabled,
    editable: disabled == false,
    multiline: true,
    onBlur,
    onChangeText,
    onFocus,
    onKeyPress,
    onSelectionChange: followCaret,
    placeholder,
    placeholderTextColor: design.mutedForeground,
    submitBehavior: 'newline',
  }

  // A phone draws the names inside the field itself.
  if (Platform.OS != 'web') {
    return (
      <TextInput
        ref={fieldRef}
        {...fieldProps}
        style={[
          styles.words,
          styles.typedWords,
          styles.phoneField,
          { maxHeight },
        ]}
      >
        <StyledPieces message={message} />
      </TextInput>
    )
  }

  // A browser's field has one color. So its words are see-through there, and the
  // same words lie behind it, where a name can have its own ground.
  return (
    <ScrollView style={[styles.scroller, { maxHeight }]}>
      <View>
        <Text aria-hidden={true} style={[styles.words, styles.wordsBehind]}>
          <StyledPieces message={message} />
          {readEndSign(message.text)}
        </Text>

        <TextInput
          ref={fieldRef}
          {...fieldProps}
          {...(activePersonId != null && {
            'aria-activedescendant': activePersonId,
          })}
          style={[
            styles.words,
            styles.overWords,
            message.text != '' && styles.seeThrough,
          ]}
          value={message.text}
        />
      </View>
    </ScrollView>
  )
}

interface StyledPiecesProps {
  message: MentionMessage
}

function StyledPieces({ message }: StyledPiecesProps) {
  const styles = useStyles(createStyles)

  return (
    <>
      {listPieces(message).map(function showPiece(piece) {
        return (
          <Text
            key={piece.start}
            style={[
              styles.typedWords,
              piece.personId != null && styles.name,
              piece.personId != null && Platform.OS == 'web' && styles.nameEdge,
            ]}
          >
            {piece.text}
          </Text>
        )
      })}
    </>
  )
}

// Without a last character a browser gives an empty last line no height.
function readEndSign(text: string): string {
  if (text == '' || text.endsWith('\n')) {
    return ZERO_WIDTH_SPACE
  }

  return ''
}

export function readTouchArea(design: Design): number {
  return Math.max(TOUCH_SIDE, design.controlHeight)
}

function readLineHeight(design: Design): number {
  return Math.round(design.bodySize * 1.5)
}

// One line is exactly as high as the button beside it.
function readLinePadding(design: Design): number {
  return (readTouchArea(design) - readLineHeight(design)) / 2
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    scroller: {
      flex: 1,
      minWidth: 0,
    },
    phoneField: {
      flex: 1,
      minWidth: 0,
      textAlignVertical: 'top',
    },
    words: {
      paddingHorizontal: design.actionGap,
      paddingVertical: readLinePadding(design),
      fontSize: design.bodySize,
      lineHeight: readLineHeight(design),
    },
    wordsBehind: {
      userSelect: 'none',
    },
    typedWords: {
      color: design.foreground,
    },
    name: {
      color: design.primaryInk,
      backgroundColor: design.secondary,
    },
    nameEdge: {
      borderRadius: 5,
      boxShadow: `0 0 0 2px ${design.secondary}`,
    },
    overWords: {
      position: 'absolute',
      top: 0,
      start: 0,
      width: '100%',
      height: '100%',
      overflow: 'hidden',
      color: design.foreground,
      caretColor: design.foreground,
      // The ring around the panel replaces the browser's own focus outline.
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    seeThrough: {
      color: design.transparent,
    },
  })

  return styles
}

prepareStyles(createStyles)
