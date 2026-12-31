import { type ReactNode, useState } from 'react'
import { type KeyDownEvent, Platform, StyleSheet, View } from 'react-native'
import { type Design, drawFocusRing } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { ZERO_WIDTH_SPACE } from '../../words-and-labels/characters'
import { Text, TextInput } from '../../words-and-labels/text/text'

interface CommentFieldProps {
  label: string
  text: string
  onTextChange: (text: string) => void
  onSend: () => void
  onCancel?: () => void
  autoFocus?: boolean
  // The buttons under the words.
  children?: ReactNode
}

export function CommentField({
  label,
  text,
  onTextChange,
  onSend,
  onCancel,
  autoFocus = false,
  children,
}: CommentFieldProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const [isFocused, setIsFocused] = useState(false)

  function handleFocus() {
    setIsFocused(true)
  }

  function handleBlur() {
    setIsFocused(false)
  }

  function handleKeyDown(event: KeyDownEvent) {
    const { key, metaKey, ctrlKey } = event.nativeEvent

    if (key == 'Escape' && onCancel != null) {
      event.stopPropagation()
      onCancel()
    }

    if (key == 'Enter' && (metaKey || ctrlKey)) {
      event.preventDefault()
      onSend()
    }
  }

  return (
    <View
      onKeyDown={handleKeyDown}
      style={[styles.frame, isFocused && styles.focused]}
    >
      <View style={styles.words}>
        {isWeb && (
          <Text aria-hidden={true} style={[styles.typed, styles.unseen]}>
            {`${text}${ZERO_WIDTH_SPACE}`}
          </Text>
        )}

        <TextInput
          accessibilityLabel={label}
          autoFocus={autoFocus}
          multiline={true}
          onBlur={handleBlur}
          onChangeText={onTextChange}
          onFocus={handleFocus}
          placeholder={label}
          placeholderTextColor={design.mutedForeground}
          style={[styles.typed, styles.input, isWeb && styles.overUnseen]}
          submitBehavior="newline"
          value={text}
        />
      </View>

      {children}
    </View>
  )
}

// A browser's field doesn't grow with its words, but a text does. So the same
// words stand unseen behind the field and give it its height.
const isWeb = Platform.OS == 'web'

const LINE_HEIGHT = 20
const FIELD_HEIGHT = 44
const BORDER_WIDTH = 1

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      borderWidth: BORDER_WIDTH,
      borderColor: design.input,
      borderRadius: Math.min(design.radiusPanel, FIELD_HEIGHT / 2),
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    focused: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    words: {
      maxHeight: 160,
      overflow: 'hidden',
    },
    typed: {
      minHeight: FIELD_HEIGHT - BORDER_WIDTH * 2,
      paddingHorizontal: design.fieldPaddingHorizontal,
      paddingVertical: (FIELD_HEIGHT - LINE_HEIGHT) / 2 - BORDER_WIDTH,
      color: design.foreground,
      fontSize: 15,
      lineHeight: LINE_HEIGHT,
    },
    input: {
      textAlignVertical: 'top',
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    unseen: {
      opacity: 0,
      userSelect: 'none',
    },
    overUnseen: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
    },
  })

  return styles
}

prepareStyles(createStyles)
