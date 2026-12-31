// How a field works. How it looks is in field.tsx.
import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'
import {
  type StyleProp,
  type TextStyle,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import { tieNoteToField } from './note'
import { SharedFieldWords } from './words'

export interface FieldProps {
  children: ReactNode
  orientation?: 'vertical' | 'horizontal' | 'responsive'
  invalid?: boolean
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export interface FieldErrorProps {
  children?: ReactNode
  errors?: readonly ({ message?: string } | null)[]
  style?: StyleProp<TextStyle>
}

interface FieldBoxProps {
  children: ReactNode
  invalid: boolean
  disabled: boolean
  entrance: EntrancePreset | undefined
  style: StyleProp<ViewStyle>
  boxStyle: StyleProp<ViewStyle>
}

interface FieldErrorNotesProps extends FieldErrorProps {
  lineStyle: StyleProp<TextStyle>
  columnStyle: StyleProp<ViewStyle>
  invalidStyle: StyleProp<TextStyle>
}

interface FieldInvalid {
  isInvalid: boolean
  // The box around the control, so an error finds the control it is about.
  fieldRef: RefObject<ViewInstance | null> | null
}

// A View does not pass color down to its text.
const SharedFieldInvalid = createContext<FieldInvalid>({
  isInvalid: false,
  fieldRef: null,
})

export function FieldBox({
  children,
  invalid,
  disabled,
  entrance,
  style,
  boxStyle,
}: FieldBoxProps) {
  const fieldRef = useRef<ViewInstance | null>(null)
  const [labelWords, tellLabelWords] = useState<string>()

  return (
    <Entrance preset={entrance} style={style}>
      <SharedFieldInvalid value={{ isInvalid: invalid, fieldRef }}>
        <View
          accessibilityRole="group"
          aria-disabled={disabled}
          ref={fieldRef}
          style={boxStyle}
        >
          <SharedFieldWords value={{ labelWords, tellLabelWords }}>
            {children}
          </SharedFieldWords>
        </View>
      </SharedFieldInvalid>
    </Entrance>
  )
}

export function useIsFieldInvalid() {
  const { isInvalid } = useContext(SharedFieldInvalid)

  return isInvalid
}

// The words of a label also name the control of the Field.
export function useNameTheControl(labelChildren: ReactNode) {
  const { tellLabelWords } = useContext(SharedFieldWords)

  useEffect(
    function nameTheControl() {
      if (typeof labelChildren != 'string') {
        return
      }

      tellLabelWords(labelChildren)

      return function forgetWords() {
        tellLabelWords(undefined)
      }
    },
    [labelChildren, tellLabelWords],
  )
}

export function FieldErrorNotes({
  children,
  errors,
  style,
  lineStyle,
  columnStyle,
  invalidStyle,
}: FieldErrorNotesProps) {
  const messages = listFieldErrorMessages(errors)
  const errorId = useId()
  const { isInvalid, fieldRef } = useContext(SharedFieldInvalid)

  const hasChildren = children != null
  const isShown = hasChildren || messages.length > 0
  const textStyle = [lineStyle, isInvalid && invalidStyle, style]

  useEffect(
    function tieErrorToField() {
      if (isShown == false) {
        return
      }

      return tieNoteToField(fieldRef?.current, errorId)
    },
    [isShown, fieldRef, errorId],
  )

  if (isShown == false) {
    return null
  }

  if (hasChildren || messages.length == 1) {
    let shownWords: ReactNode = messages[0]

    if (hasChildren) {
      shownWords = children
    }

    return (
      <Text accessibilityRole="alert" nativeID={errorId} style={textStyle}>
        {shownWords}
      </Text>
    )
  }

  return (
    <View accessibilityRole="alert" nativeID={errorId} style={columnStyle}>
      {messages.map(function showFieldErrorLine(message) {
        return (
          <Text key={message} style={textStyle}>
            {message}
          </Text>
        )
      })}
    </View>
  )
}

function listFieldErrorMessages(notes: FieldErrorProps['errors']): string[] {
  if (notes == null) {
    return []
  }

  const messages: string[] = []

  for (const note of notes) {
    if (note == null) {
      continue
    }

    const message = note.message

    if (message == null) {
      continue
    }

    if (message == '') {
      continue
    }

    messages.push(message)
  }

  return messages
}
