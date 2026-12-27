import { type ReactNode, type Ref, useState } from 'react'
import {
  I18nManager,
  type StyleProp,
  StyleSheet,
  type TextInputChangeEvent,
  type TextInputSelectionChangeEvent,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import { useDirection } from './direction'
import { Entrance, type EntrancePreset } from './entrance'
import { Text } from './text'

// What the fields for numbers, money and phone numbers have in common.
export interface TypedFieldProps {
  label: string
  placeholder?: string
  description?: string
  error?: string
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface TypedFieldFrameProps {
  label: string
  description: string | undefined
  error: string | undefined
  isFocused: boolean
  isDisabled: boolean
  style: StyleProp<ViewStyle>
  entrance: EntrancePreset | undefined
  noteId: string
  frameRef?: Ref<ViewInstance>
  children: ReactNode
}

interface CaretPlace {
  start: number
  end: number
}

export function TypedFieldFrame({
  label,
  description,
  error,
  isFocused,
  isDisabled,
  style,
  entrance,
  noteId,
  frameRef,
  children,
}: TypedFieldFrameProps) {
  const looks = useLooks(describeLooks)
  const hasError = error != null && error != ''

  return (
    <Entrance preset={entrance} style={[looks.fill, style]}>
      <View style={isDisabled && looks.disabled}>
        <Text style={looks.label}>{label}</Text>

        <View
          ref={frameRef}
          collapsable={false}
          style={[
            looks.frame,
            isFocused && looks.frameFocused,
            hasError && looks.frameInvalid,
          ]}
        >
          {children}
        </View>

        <FieldNote description={description} error={error} noteId={noteId} />
      </View>
    </Entrance>
  )
}

interface FieldNoteProps {
  description: string | undefined
  error: string | undefined
  noteId: string
}

// A browser reads the text under the field by its id, a phone reads the hint.
export function describeField({ description, error, noteId }: FieldNoteProps) {
  if (error != null && error != '') {
    return {
      'aria-invalid': true,
      'aria-describedby': noteId,
      accessibilityHint: error,
    }
  }

  if (description != null && description != '') {
    return { 'aria-describedby': noteId, accessibilityHint: description }
  }

  return {}
}

function FieldNote({ description, error, noteId }: FieldNoteProps) {
  const looks = useLooks(describeLooks)

  if (error != null && error != '') {
    return (
      <Text
        accessibilityRole="alert"
        id={noteId}
        style={[looks.note, looks.error]}
      >
        {error}
      </Text>
    )
  }

  if (description == null || description == '') {
    return null
  }

  return (
    <Text accessibilityLiveRegion="polite" id={noteId} style={looks.note}>
      {description}
    </Text>
  )
}

// A browser and a phone put the caret at the end when the text is changed for
// them. This puts it back, and then lets the person move it again.
export function useTypedCaret() {
  const [caretPlace, setCaretPlace] = useState<CaretPlace | undefined>()

  function placeCaret(caret: number) {
    setCaretPlace({ start: caret, end: caret })
  }

  function letCaretGo(event: TextInputSelectionChangeEvent) {
    const { start, end } = event.nativeEvent.selection

    if (caretPlace == null) {
      return
    }

    if (start != caretPlace.start || end != caretPlace.end) {
      setCaretPlace(undefined)
    }
  }

  return { caretPlace, placeCaret, letCaretGo }
}

// A phone sends the caret with the text. A browser keeps it on the field.
export function readTypedCaret(event: TextInputChangeEvent): number {
  const { selection, text } = event.nativeEvent
  const field: unknown = event.nativeEvent.target

  if (selection != null) {
    return selection.end
  }

  if (typeof field != 'object' || field == null) {
    return text.length
  }

  if ('selectionEnd' in field && typeof field.selectionEnd == 'number') {
    return field.selectionEnd
  }

  return text.length
}

// Numbers run from left to right everywhere, but start at the field's own side.
export function useNumberAlign() {
  const direction = useDirection()

  if (direction == 'rtl' || I18nManager.getConstants().isRTL) {
    return 'right'
  }

  return 'left'
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    // Otherwise a field in a centered place is as narrow as its number.
    fill: {
      alignSelf: 'stretch',
    },
    label: {
      marginBottom: design.captionGap,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    frame: {
      height: design.controlHeight,
      flexDirection: 'row',
      alignItems: 'stretch',
      borderRadius: design.radiusMedium,
      borderWidth: 1,
      borderColor: design.input,
      backgroundColor: design.background,
    },
    frameFocused: {
      borderColor: design.ring,
      boxShadow: [
        {
          offsetX: 0,
          offsetY: 0,
          blurRadius: 0,
          spreadDistance: design.focusRingWidth,
          color: design.focusRing,
        },
      ],
    },
    frameInvalid: {
      borderColor: design.destructive,
    },
    note: {
      marginTop: design.captionGap,
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    error: {
      color: design.destructive,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
  })

  return looks
}

prepareLooks(describeLooks)
