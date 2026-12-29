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

type FieldOrientation = 'vertical' | 'horizontal' | 'responsive'
type FieldLegendVariant = 'legend' | 'label'

interface FieldInvalid {
  isInvalid: boolean
  // The box around the control, so an error finds the control it is about.
  fieldRef: RefObject<ViewInstance | null> | null
}

interface FieldErrorNote {
  message?: string
}

type FieldDirection = Looks['stack'] | Looks['row']
type FieldLegendLook = Looks['legend'] | Looks['label']
type MarkedColor = Looks['marked'] | null
type DisabledLook = Looks['disabled'] | null

interface FieldSetProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface FieldLegendProps {
  children: ReactNode
  variant?: FieldLegendVariant
  style?: StyleProp<TextStyle>
}

interface FieldGroupProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface FieldProps {
  children: ReactNode
  orientation?: FieldOrientation
  invalid?: boolean
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface FieldContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface FieldLabelProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface FieldTitleProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface FieldDescriptionProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface FieldSeparatorLabelProps {
  children: ReactNode
}

interface FieldSeparatorProps {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}

interface FieldErrorProps {
  children?: ReactNode
  errors?: readonly (FieldErrorNote | null)[]
  style?: StyleProp<TextStyle>
}

export function FieldSet({ children, style }: FieldSetProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.set, style]}>{children}</View>
}

export function FieldLegend({
  children,
  style,
  variant = 'legend',
}: FieldLegendProps) {
  const looks = useLooks(describeLooks)
  const chosenLook = pickFieldLegendLook(variant, looks)

  return <Text style={[chosenLook, style]}>{children}</Text>
}

export function FieldGroup({ children, style }: FieldGroupProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.group, style]}>{children}</View>
}

export function Field({
  children,
  orientation = 'vertical',
  invalid = false,
  disabled = false,
  style,
  entrance,
}: FieldProps) {
  const looks = useLooks(describeLooks)
  const chosenDirection = pickFieldDirection(orientation, looks)
  const disabledLook = pickFieldDisabledLook(disabled, looks)
  const fieldRef = useRef<ViewInstance | null>(null)
  const fieldInvalid: FieldInvalid = { isInvalid: invalid, fieldRef }
  const fieldStyle = [chosenDirection, disabledLook]

  return (
    <Entrance preset={entrance} style={[looks.fill, style]}>
      <sharedFieldInvalid.Provider value={fieldInvalid}>
        <View
          accessibilityRole="group"
          accessibilityState={{ disabled }}
          ref={fieldRef}
          style={fieldStyle}
        >
          {children}
        </View>
      </sharedFieldInvalid.Provider>
    </Entrance>
  )
}

export function FieldContent({ children, style }: FieldContentProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.details, style]}>{children}</View>
}

export function FieldLabel({ children, style }: FieldLabelProps) {
  const looks = useLooks(describeLooks)
  const markedColor = useMarkedColor()

  return <Text style={[looks.label, markedColor, style]}>{children}</Text>
}

export function FieldTitle({ children, style }: FieldTitleProps) {
  const looks = useLooks(describeLooks)
  const markedColor = useMarkedColor()

  return <Text style={[looks.label, markedColor, style]}>{children}</Text>
}

export function FieldDescription({ children, style }: FieldDescriptionProps) {
  const looks = useLooks(describeLooks)
  const markedColor = useMarkedColor()

  return <Text style={[looks.description, markedColor, style]}>{children}</Text>
}

function FieldSeparatorLabel({ children }: FieldSeparatorLabelProps) {
  const looks = useLooks(describeLooks)
  const isPlainWords = typeof children == 'string'

  if (isPlainWords) {
    return <Text style={looks.separatorWords}>{children}</Text>
  }

  return <View>{children}</View>
}

export function FieldSeparator({ children, style }: FieldSeparatorProps) {
  const looks = useLooks(describeLooks)
  // The row keeps flex on the width, so the hairline does not grow taller.
  const hasChildren = children != null

  if (hasChildren) {
    return (
      <View style={[looks.separator, style]}>
        <View style={looks.rule} />
        <FieldSeparatorLabel>{children}</FieldSeparatorLabel>
        <View style={looks.rule} />
      </View>
    )
  }

  return (
    <View style={[looks.separator, style]}>
      <View style={looks.rule} />
    </View>
  )
}

export function FieldError({ children, errors, style }: FieldErrorProps) {
  const looks = useLooks(describeLooks)
  const markedColor = useMarkedColor()
  const messages = listFieldErrorMessages(errors)
  const singleMessage = readSingleMessage(messages)

  const errorId = useId()
  const { fieldRef } = useContext(sharedFieldInvalid)

  const hasChildren = children != null
  const isThereNoMessage = messages.length == 0
  const isShown = hasChildren || isThereNoMessage == false

  useEffect(
    function tieErrorToField() {
      if (isShown == false) {
        return
      }

      return tieNoteToField(fieldRef?.current, errorId)
    },
    [isShown, fieldRef, errorId],
  )

  if (hasChildren) {
    return (
      <Text
        accessibilityRole="alert"
        nativeID={errorId}
        style={[looks.error, markedColor, style]}
      >
        {children}
      </Text>
    )
  }

  if (isThereNoMessage) {
    return null
  }

  const isSingleMessage = singleMessage != null

  if (isSingleMessage) {
    return (
      <Text
        accessibilityRole="alert"
        nativeID={errorId}
        style={[looks.error, markedColor, style]}
      >
        {singleMessage}
      </Text>
    )
  }

  function showFieldErrorLine(message: string) {
    return (
      <Text key={message} style={[looks.error, markedColor, style]}>
        {message}
      </Text>
    )
  }

  return (
    <View
      accessibilityRole="alert"
      nativeID={errorId}
      style={looks.errorColumn}
    >
      {messages.map(showFieldErrorLine)}
    </View>
  )
}
const FIELD_FONT_WEIGHT = '500' as const
const fieldRuleThickness = 1

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    fill: {
      width: '100%',
    },
    set: {
      flexDirection: 'column',
      gap: design.dialogGap,
      width: '100%',
    },
    stack: {
      flexDirection: 'column',
      gap: design.actionGap,
      width: '100%',
    },
    group: {
      flexDirection: 'column',
      alignItems: 'stretch',
      gap: design.dialogGap,
      width: '100%',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.dialogGap,
      width: '100%',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    legend: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: FIELD_FONT_WEIGHT,
    },
    label: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: FIELD_FONT_WEIGHT,
    },
    details: {
      flexDirection: 'column',
      flex: 1,
      gap: design.captionGap,
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    marked: {
      color: design.destructiveInk,
    },
    separator: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
      width: '100%',
    },
    rule: {
      height: fieldRuleThickness,
      flex: 1,
      backgroundColor: design.border,
    },
    separatorWords: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    error: {
      color: design.destructiveInk,
      fontSize: design.labelSize,
    },
    errorColumn: {
      flexDirection: 'column',
      gap: design.captionGap,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickFieldDirection(
  orientation: FieldOrientation,
  looks: Looks,
): FieldDirection {
  switch (orientation) {
    case 'vertical':
      return looks.stack

    case 'horizontal':
      return looks.row

    case 'responsive':
      return looks.stack
  }
}

function pickFieldLegendLook(
  variant: FieldLegendVariant,
  looks: Looks,
): FieldLegendLook {
  switch (variant) {
    case 'legend':
      return looks.legend

    case 'label':
      return looks.label
  }
}

function pickMarkedColor(isInvalid: boolean, looks: Looks): MarkedColor {
  const isMarked = isInvalid

  if (isMarked) {
    return looks.marked
  }

  return null
}

function pickFieldDisabledLook(
  isDisabled: boolean,
  looks: Looks,
): DisabledLook {
  const isBlocked = isDisabled

  if (isBlocked) {
    return looks.disabled
  }

  return null
}

function useMarkedColor(): MarkedColor {
  const looks = useLooks(describeLooks)
  const fieldInvalid = useContext(sharedFieldInvalid)

  return pickMarkedColor(fieldInvalid.isInvalid, looks)
}

function listFieldErrorMessages(
  notes: readonly (FieldErrorNote | null)[] | undefined,
): string[] {
  const isNotesMissing = notes == null

  if (isNotesMissing) {
    return []
  }

  const messages: string[] = []

  for (const note of notes) {
    const isNoteMissing = note == null

    if (isNoteMissing) {
      continue
    }

    const message = note.message
    const isMessageMissing = message == null

    if (isMessageMissing) {
      continue
    }

    const isMessageBlank = message == ''

    if (isMessageBlank) {
      continue
    }

    messages.push(message)
  }

  return messages
}

function readSingleMessage(messages: readonly string[]): string | null {
  const isNotOneMessage = messages.length != 1

  if (isNotOneMessage) {
    return null
  }

  const onlyMessage = messages[0]

  const isOnlyMessageMissing = onlyMessage == null

  if (isOnlyMessageMissing) {
    return null
  }

  return onlyMessage
}

// A View does not pass color down to its text.
const sharedFieldInvalid = createContext<FieldInvalid>({
  isInvalid: false,
  fieldRef: null,
})

prepareLooks(describeLooks)
