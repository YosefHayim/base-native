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
  StyleSheet,
  type TextStyle,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { tieNoteToField } from './field-note'

interface FormFieldShare {
  name: string
  error: string | null
  id: string
}

interface FormProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface FormFieldProps {
  name: string
  error?: string | null
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface FormItemProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface FormLabelProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface FormControlProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface FormDescriptionProps {
  children?: ReactNode
  style?: StyleProp<TextStyle>
}

interface FormMessageFromFieldProps {
  style: StyleProp<TextStyle> | undefined
}

interface FormMessageProps {
  children?: ReactNode
  style?: StyleProp<TextStyle>
}

export function Form({ children, style, entrance }: FormProps) {
  const looks = useLooks(describeLooks)

  return (
    <Entrance preset={entrance} style={[looks.column, style]}>
      <View style={[looks.column, looks.rows]}>{children}</View>
    </Entrance>
  )
}

export function FormField({
  name,
  error = null,
  children,
  style,
}: FormFieldProps) {
  const id = useId()

  const fieldShare: FormFieldShare = { name, error, id }
  const controlRef = useRef<ViewInstance | null>(null)
  const isStyleMissing = style == null

  if (isStyleMissing) {
    return (
      <sharedFormField.Provider value={fieldShare}>
        <sharedFormControl.Provider value={controlRef}>
          {children}
        </sharedFormControl.Provider>
      </sharedFormField.Provider>
    )
  }

  return (
    <sharedFormField.Provider value={fieldShare}>
      <sharedFormControl.Provider value={controlRef}>
        <View style={style}>{children}</View>
      </sharedFormControl.Provider>
    </sharedFormField.Provider>
  )
}

export function FormItem({ children, style }: FormItemProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.item, style]}>{children}</View>
}

export function FormLabel({ children, style }: FormLabelProps) {
  const looks = useLooks(describeLooks)
  const fieldShare = useFormField()

  const isErrorMissing = fieldShare.error == null

  if (isErrorMissing) {
    return (
      <View style={looks.labelRow}>
        <Text style={[looks.label, style]}>{children}</Text>
      </View>
    )
  }

  return (
    <View style={looks.labelRow}>
      <Text style={[looks.label, style]}>{children}</Text>
      <Text accessibilityRole="alert" style={looks.labelError}>
        {fieldShare.error}
      </Text>
    </View>
  )
}

export function FormControl({ children, style }: FormControlProps) {
  const controlRef = useContext(sharedFormControl)

  return (
    <View ref={controlRef} style={style}>
      {children}
    </View>
  )
}

export function FormDescription({ children, style }: FormDescriptionProps) {
  const looks = useLooks(describeLooks)
  const isChildrenMissing = children == null

  if (isChildrenMissing) {
    return null
  }

  return <Text style={[looks.description, style]}>{children}</Text>
}

function FormMessageFromField({ style }: FormMessageFromFieldProps) {
  const looks = useLooks(describeLooks)
  const fieldShare = useFormField()

  const messageId = useTiedMessage(fieldShare.error)
  const isErrorMissing = fieldShare.error == null

  if (isErrorMissing) {
    return null
  }

  return (
    <Text nativeID={messageId} style={[looks.message, style]}>
      {fieldShare.error}
    </Text>
  )
}

export function FormMessage({ children, style }: FormMessageProps) {
  const looks = useLooks(describeLooks)
  const messageId = useTiedMessage(children)
  const isChildrenMissing = children == null

  if (isChildrenMissing) {
    return <FormMessageFromField style={style} />
  }

  return (
    <Text nativeID={messageId} style={[looks.message, style]}>
      {children}
    </Text>
  )
}

// A screen reader then says the message together with the field.
function useTiedMessage(message: ReactNode): string {
  const messageId = useId()
  const controlRef = useContext(sharedFormControl)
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

const FULL_WIDTH = '100%'

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    column: {
      flexDirection: 'column',
      width: FULL_WIDTH,
    },
    rows: {
      gap: design.dialogGap,
    },
    item: {
      flexDirection: 'column',
      gap: design.captionGap,
      width: FULL_WIDTH,
    },
    label: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    labelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: design.actionGap,
    },
    labelError: {
      color: design.destructiveInk,
      flexShrink: 1,
      fontSize: design.labelSize,
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    message: {
      color: design.destructiveInk,
      fontSize: design.labelSize,
    },
  })

  return looks
}

export function useFormField(): FormFieldShare {
  const fieldShare = useContext(sharedFormField)

  const isOutsideFormField = fieldShare == null

  if (isOutsideFormField) {
    throw new Error('useFormField must sit inside FormField')
  }

  return fieldShare
}

const sharedFormField = createContext<FormFieldShare | null>(null)
// The box around the control, so a message finds the control it is about.
const sharedFormControl = createContext<RefObject<ViewInstance | null> | null>(
  null,
)

prepareLooks(describeLooks)
