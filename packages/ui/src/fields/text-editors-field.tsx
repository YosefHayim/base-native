import {
  Platform,
  type StyleProp,
  StyleSheet,
  type TextInputKeyPressEvent,
  type TextStyle,
  View,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Text, TextInput } from '../words-and-labels/text'
import type { EditorWriting } from './text-editors-changes'
import type { EditorButtonName } from './text-editors-icon'
import {
  type FieldPiece,
  listFieldPieces,
  showBullets,
} from './text-editors-pieces'
import { type EditorSize, useEditorShare } from './text-editors-share'

interface EditorFieldProps {
  style: StyleProp<TextStyle>
}

// A thin line around each letter makes it bold without making it wider.
const THICK_LETTERS = {
  color: 'inherit',
  WebkitTextStrokeWidth: '0.045em',
}

// The field where the Markdown is written.
export function EditorField({ style }: EditorFieldProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const share = useEditorShare()
  const { text } = share.writing
  const sizeLook = pickSizeLook(share.size, looks)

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
      <TextInput {...fieldProps} style={[looks.words, sizeLook, style]}>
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
    <View style={[looks.stack, sizeLook]}>
      <Text
        aria-hidden={true}
        style={[looks.words, looks.wordsBehind, lineByLineLook, style]}
      >
        <StyledPieces writing={share.writing} />
        {ZERO_WIDTH_SPACE}
      </Text>

      <TextInput
        {...fieldProps}
        value={showBullets(text)}
        style={[
          looks.words,
          style,
          looks.overWords,
          text != '' && seeThroughLook,
        ]}
        onKeyPress={handleKeyPress}
      />
    </View>
  )
}

// Without a last letter a browser gives an empty last line no height.
const ZERO_WIDTH_SPACE = '\u200b'

interface StyledPiecesProps {
  writing: EditorWriting
}

function StyledPieces({ writing }: StyledPiecesProps) {
  const looks = useLooks(describeLooks)

  return listFieldPieces(writing).map(function showPiece(piece) {
    return (
      <Text key={piece.start} style={listPieceLooks(piece, looks)}>
        {piece.words}
      </Text>
    )
  })
}

function listPieceLooks(
  piece: FieldPiece,
  looks: Looks,
): StyleProp<TextStyle>[] {
  const { marks, link, isHeading } = piece
  const isStruck = marks.includes('strike')

  if (Platform.OS == 'web') {
    // Other letters than the field's own would be wider or narrower, and the
    // caret would stand beside its word. So only the drawing changes here.
    return [
      marks.includes('bold') && THICK_LETTERS,
      isHeading && piece.isSign == false && THICK_LETTERS,
      piece.isSign && looks.sign,
      piece.isSign && piece.isOnCaretLine == false && looks.farSign,
      marks.includes('code') && looks.codeGround,
      link != null && looks.link,
      isStruck && looks.struck,
      link != null && isStruck && looks.struckLink,
    ]
  }

  return [
    isHeading && looks.heading,
    piece.isSign && looks.sign,
    piece.isSign && looks.farSign,
    marks.includes('bold') && looks.bold,
    marks.includes('italic') && looks.italic,
    marks.includes('code') && looks.codeGround,
    marks.includes('code') && looks.codeLetters,
    link != null && looks.link,
    isStruck && looks.struck,
    link != null && isStruck && looks.struckLink,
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

function pickSizeLook(size: EditorSize, looks: Looks) {
  if (size == 'sm') {
    return looks.small
  }

  return looks.medium
}

type Looks = ReturnType<typeof describeLooks>

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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
      lineHeight: Math.round(Math.max(design.bodySize, 16) * 1.5),
      textAlignVertical: 'top',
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
      lineHeight: Math.round(Math.max(design.bodySize, 16) * 1.7),
      fontWeight: '600',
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

  return looks
}

prepareLooks(describeLooks)
