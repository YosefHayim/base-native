// How a form works. How it looks is in form.tsx.
import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useId,
  useRef,
} from 'react'
import {
  type StyleProp,
  type TextStyle,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { Text } from '../../words-and-labels/text/text'
import { tieNoteToField } from '../field/note'

interface FormFieldShare {
  name: string
  error: string | null
  id: string
}

interface FormFieldProps {
  name: string
  error?: string | null
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface FormControlProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface FormMessageWordsProps {
  children: ReactNode
  style: StyleProp<TextStyle>
}

const SharedFormField = createContext<FormFieldShare | null>(null)
// The box around the control, so a message finds the control it is about.
const SharedFormControl = createContext<RefObject<ViewInstance | null> | null>(
  null,
)

export function FormField({
  name,
  error = null,
  children,
  style,
}: FormFieldProps) {
  const id = useId()
  const controlRef = useRef<ViewInstance | null>(null)
  let held = children

  if (style != null) {
    held = <View style={style}>{children}</View>
  }

  return (
    <SharedFormField value={{ name, error, id }}>
      <SharedFormControl value={controlRef}>{held}</SharedFormControl>
    </SharedFormField>
  )
}

export function FormControl({ children, style }: FormControlProps) {
  const controlRef = useContext(SharedFormControl)

  return (
    <View ref={controlRef} style={style}>
      {children}
    </View>
  )
}

export function useFormField(): FormFieldShare {
  const fieldShare = useContext(SharedFormField)

  if (fieldShare == null) {
    throw new Error('useFormField must sit inside FormField')
  }

  return fieldShare
}

// Your own message, or the error of the FormField when there is none.
export function FormMessageWords({ children, style }: FormMessageWordsProps) {
  const messageId = useTiedMessage(children)

  if (children == null) {
    return <FormFieldError style={style} />
  }

  return (
    <Text nativeID={messageId} style={style}>
      {children}
    </Text>
  )
}

function FormFieldError({ style }: { style: StyleProp<TextStyle> }) {
  const { error } = useFormField()
  const messageId = useTiedMessage(error)

  if (error == null) {
    return null
  }

  return (
    <Text nativeID={messageId} style={style}>
      {error}
    </Text>
  )
}

// A screen reader then says the message together with the field.
function useTiedMessage(message: ReactNode): string {
  const messageId = useId()
  const controlRef = useContext(SharedFormControl)
  const isShown = message != null

  useEffect(
    function tieMessageToField() {
      if (isShown == false) {
        return
      }

      return tieNoteToField(controlRef?.current, messageId)
    },
    [isShown, controlRef, messageId],
  )

  return messageId
}
