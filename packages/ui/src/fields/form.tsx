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
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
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

  if (style == null) {
    return (
      <SharedFormField value={fieldShare}>
        <SharedFormControl value={controlRef}>{children}</SharedFormControl>
      </SharedFormField>
    )
  }

  return (
    <SharedFormField value={fieldShare}>
      <SharedFormControl value={controlRef}>
        <View style={style}>{children}</View>
      </SharedFormControl>
    </SharedFormField>
  )
}

export function FormItem({ children, style }: FormItemProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.item, style]}>{children}</View>
}

export function FormLabel({ children, style }: FormLabelProps) {
  const looks = useLooks(describeLooks)
  const fieldShare = useFormField()

  if (fieldShare.error == null) {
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
  const controlRef = useContext(SharedFormControl)

  return (
    <View ref={controlRef} style={style}>
      {children}
    </View>
  )
}

export function FormDescription({ children, style }: FormDescriptionProps) {
  const looks = useLooks(describeLooks)

  if (children == null) {
    return null
  }

  return <Text style={[looks.description, style]}>{children}</Text>
}

function FormMessageFromField({ style }: FormMessageFromFieldProps) {
  const looks = useLooks(describeLooks)
  const fieldShare = useFormField()

  const messageId = useTiedMessage(fieldShare.error)

  if (fieldShare.error == null) {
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

  if (children == null) {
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
  const fieldShare = useContext(SharedFormField)

  if (fieldShare == null) {
    throw new Error('useFormField must sit inside FormField')
  }

  return fieldShare
}

const SharedFormField = createContext<FormFieldShare | null>(null)
// The box around the control, so a message finds the control it is about.
const SharedFormControl = createContext<RefObject<ViewInstance | null> | null>(
  null,
)

prepareLooks(describeLooks)
