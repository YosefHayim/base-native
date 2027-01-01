import {
  Platform,
  type StyleProp,
  StyleSheet,
  type TextInputKeyPressEvent,
  type TextStyle,
  View,
} from 'react-native'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { ZERO_WIDTH_SPACE } from '../../words-and-labels/characters'
import { Text, TextInput } from '../../words-and-labels/text/text'
import type { EditorWriting } from './changes'
import type { EditorButtonName } from './icon'
import { type FieldPiece, listFieldPieces, showBullets } from './pieces'
import { type EditorSize, useEditorShare } from './share'

interface EditorFieldProps {
  style: StyleProp<TextStyle>
}

// A thin line around each letter makes it bold without making it wider.
const THICK_LETTERS = {
  color: 'inherit',
  WebkitTextStrokeWidth: '0.045em',
}

// Android loses its place when a field whose words have line heights is drawn
// again after a letter: a heading is gone, or the text stands at the bottom.
const hasLineHeights = Platform.OS != 'android'

// The field where the Markdown is written.
export function EditorField({ style }: EditorFieldProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const share = useEditorShare()
  const { text } = share.writing
  const sizeLook = pickSizeLook(share.size, styles)

  function handleKeyPress(event: TextInputKeyPressEvent) {
    const buttonName = readShortcut(event)

    if (buttonName != null) {
      event.preventDefault()
      share.onPressButton(buttonName)
    }
  }

  const fieldProps = {
    ref: share.fieldRef,
    multiline: true,
    placeholderTextColor: design.mutedForeground,
    onChange: share.onChange,
    onSelectionChange: share.onSelectionChange,
    onFocus: function showFocus() {
      share.onFocusChange(true)
    },
    onBlur: function hideFocus() {
      share.onFocusChange(false)
    },
    ...(share.placeholder != null && {
      accessibilityLabel: share.placeholder,
      placeholder: share.placeholder,
    }),
    ...(share.placedChoice != null && { selection: share.placedChoice }),
  }

  // A phone draws the look of each word inside the field itself.
  if (Platform.OS != 'web') {
    return (
      <TextInput
        {...fieldProps}
        style={[styles.words, hasLineHeights && styles.lines, sizeLook, style]}
      >
        {text != '' && <StyledPieces writing={share.writing} />}
      </TextInput>
    )
  }

  // A browser's field turns each line by its own first letter, Hebrew or English.
  const lineByLineLook = {
    color: design.foreground,
    unicodeBidi: 'plaintext',
  } as const

  const seeThroughLook = {
    color: design.transparent,
    caretColor: design.foreground,
  }

  // A browser's field has one look and doesn't grow with its words. So the same
  // words lie behind it: they give it its height and show how each word looks.
  return (
    <View style={[styles.stack, sizeLook]}>
      <Text
        aria-hidden={true}
        style={[
          styles.words,
          styles.lines,
          styles.wordsBehind,
          lineByLineLook,
          style,
        ]}
      >
        <StyledPieces writing={share.writing} />
        {/* Without a last letter a browser gives an empty last line no height. */}
        {ZERO_WIDTH_SPACE}
      </Text>

      <TextInput
        {...fieldProps}
        value={showBullets(text)}
        style={[
          styles.words,
          styles.lines,
          style,
          styles.overWords,
          text != '' && seeThroughLook,
        ]}
        onKeyPress={handleKeyPress}
      />
    </View>
  )
}

interface StyledPiecesProps {
  writing: EditorWriting
}

function StyledPieces({ writing }: StyledPiecesProps) {
  const styles = useStyles(createStyles)

  return listFieldPieces(writing).map(function showPiece(piece) {
    return (
      <Text key={piece.start} style={listPieceLooks(piece, styles)}>
        {piece.words}
      </Text>
    )
  })
}

function listPieceLooks(
  piece: FieldPiece,
  styles: Styles,
): StyleProp<TextStyle>[] {
  const { marks, link, isHeading } = piece
  const isStruck = marks.includes('strike')

  if (Platform.OS == 'web') {
    // Other letters than the field's own would be wider or narrower, and the
    // caret would stand beside its word. So only the drawing changes here.
    return [
      marks.includes('bold') && THICK_LETTERS,
      isHeading && piece.isSign == false && THICK_LETTERS,
      piece.isSign && styles.sign,
      piece.isSign && piece.isOnCaretLine == false && styles.farSign,
      marks.includes('code') && styles.codeGround,
      link != null && styles.link,
      isStruck && styles.struck,
      link != null && isStruck && styles.struckLink,
    ]
  }

  return [
    isHeading && styles.heading,
    isHeading && hasLineHeights && styles.headingLines,
    piece.isSign && styles.sign,
    piece.isSign && styles.farSign,
    marks.includes('bold') && styles.bold,
    marks.includes('italic') && styles.italic,
    marks.includes('code') && styles.codeGround,
    marks.includes('code') && styles.codeLetters,
    link != null && styles.link,
    isStruck && styles.struck,
    link != null && isStruck && styles.struckLink,
  ]
}

function readShortcut(event: TextInputKeyPressEvent): EditorButtonName | null {
  const keyPress: object = event.nativeEvent
  const { key } = event.nativeEvent
  const hasCommand = isHeld(keyPress, 'metaKey') || isHeld(keyPress, 'ctrlKey')

  if (hasCommand == false || isHeld(keyPress, 'altKey')) {
    return null
  }

  switch (key.toLowerCase()) {
    case 'b':
      return 'bold'
    case 'i':
      return 'italic'
    case 'k':
      return 'link'
    case 'y':
      return 'redo'
    case 'z':
      if (isHeld(keyPress, 'shiftKey')) {
        return 'redo'
      }

      return 'undo'
    default:
      return null
  }
}

function isHeld(
  keyPress: object,
  keyName: 'metaKey' | 'ctrlKey' | 'altKey' | 'shiftKey',
): boolean {
  return Reflect.get(keyPress, keyName) == true
}

function pickSizeLook(size: EditorSize, styles: Styles) {
  if (size == 'sm') {
    return styles.small
  }

  return styles.medium
}

type Styles = ReturnType<typeof createStyles>

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    stack: {
      width: '100%',
      flexGrow: 1,
    },
    small: {
      minHeight: 80,
    },
    medium: {
      minHeight: 144,
    },
    words: {
      width: '100%',
      paddingHorizontal: 0,
      paddingVertical: 0,
      color: design.foreground,
      // A smaller size makes Safari on an iPhone zoom into the field.
      fontSize: Math.max(design.bodySize, 16),
      textAlignVertical: 'top',
    },
    lines: {
      lineHeight: Math.round(Math.max(design.bodySize, 16) * 1.5),
    },
    wordsBehind: {
      userSelect: 'none',
    },
    sign: {
      color: design.mutedForeground,
    },
    farSign: {
      opacity: 0.45,
    },
    heading: {
      fontSize: Math.round(Math.max(design.bodySize, 16) * 1.25),
      fontWeight: '600',
    },
    headingLines: {
      lineHeight: Math.round(Math.max(design.bodySize, 16) * 1.7),
    },
    bold: {
      fontWeight: '700',
    },
    italic: {
      fontStyle: 'italic',
    },
    struck: {
      color: design.mutedForeground,
      textDecorationLine: 'line-through',
    },
    link: {
      color: design.primaryInk,
      textDecorationLine: 'underline',
    },
    struckLink: {
      textDecorationLine: 'underline line-through',
    },
    codeGround: {
      backgroundColor: design.secondary,
    },
    codeLetters: {
      fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }),
    },
    overWords: {
      position: 'absolute',
      top: 0,
      start: 0,
      width: '100%',
      height: '100%',
      overflow: 'hidden',
      // The ring around the whole editor replaces the browser's own outline.
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
  })

  return styles
}

prepareStyles(createStyles)
