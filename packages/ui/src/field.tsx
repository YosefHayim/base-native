import { createContext, type ReactNode, useContext } from 'react'
import {
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

type FieldOrientation = 'vertical' | 'horizontal' | 'responsive'
type FieldLegendVariant = 'legend' | 'label'

interface FieldInvalid {
  isInvalid: boolean
}

interface FieldErrorNote {
  message?: string
}

// A View does not pass color down to its text.
const sharedFieldInvalid = createContext<FieldInvalid>({ isInvalid: false })
const FIELD_FONT_WEIGHT = '500' as const
const fieldRuleThickness = 1

const looks = StyleSheet.create({
  stack: {
    flexDirection: 'column',
    gap: theme.dialogGap,
    width: '100%',
  },
  group: {
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: theme.dialogGap,
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.dialogGap,
    width: '100%',
  },
  disabled: {
    opacity: theme.disabledOpacity,
  },
  legend: {
    color: theme.foreground,
    fontSize: theme.bodySize,
    fontWeight: FIELD_FONT_WEIGHT,
  },
  label: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: FIELD_FONT_WEIGHT,
  },
  details: {
    flexDirection: 'column',
    flex: 1,
    gap: theme.captionGap,
  },
  description: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  marked: {
    color: theme.destructive,
  },
  separator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.actionGap,
    width: '100%',
  },
  rule: {
    height: fieldRuleThickness,
    flex: 1,
    backgroundColor: theme.border,
  },
  separatorWords: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  error: {
    color: theme.destructive,
    fontSize: theme.labelSize,
  },
  errorColumn: {
    flexDirection: 'column',
    gap: theme.captionGap,
  },
})

type FieldDirection = (typeof looks)['stack'] | (typeof looks)['row']
type FieldLegendLook = (typeof looks)['legend'] | (typeof looks)['label']
type MarkedColor = (typeof looks)['marked'] | null
type DisabledLook = (typeof looks)['disabled'] | null

function pickFieldDirection(orientation: FieldOrientation): FieldDirection {
  switch (orientation) {
    case 'vertical':
      return looks.stack

    case 'horizontal':
      return looks.row

    case 'responsive':
      return looks.stack
  }
}

function pickFieldLegendLook(variant: FieldLegendVariant): FieldLegendLook {
  switch (variant) {
    case 'legend':
      return looks.legend

    case 'label':
      return looks.label
  }
}

function pickMarkedColor(isInvalid: boolean): MarkedColor {
  const isMarked = isInvalid

  if (isMarked) {
    return looks.marked
  }

  return null
}

function pickFieldDisabledLook(isDisabled: boolean): DisabledLook {
  const isBlocked = isDisabled

  if (isBlocked) {
    return looks.disabled
  }

  return null
}

function useMarkedColor(): MarkedColor {
  const fieldInvalid = useContext(sharedFieldInvalid)

  return pickMarkedColor(fieldInvalid.isInvalid)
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

interface FieldSetProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function FieldSet({ children, style }: FieldSetProps) {
  return <View style={[looks.stack, style]}>{children}</View>
}

interface FieldLegendProps {
  children: ReactNode
  variant?: FieldLegendVariant
  style?: StyleProp<TextStyle>
}

export function FieldLegend({
  children,
  style,
  variant = 'legend',
}: FieldLegendProps) {
  const chosenLook = pickFieldLegendLook(variant)

  return <Text style={[chosenLook, style]}>{children}</Text>
}

interface FieldGroupProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function FieldGroup({ children, style }: FieldGroupProps) {
  return <View style={[looks.group, style]}>{children}</View>
}

interface FieldProps {
  children: ReactNode
  orientation?: FieldOrientation
  invalid?: boolean
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function Field({
  children,
  orientation = 'vertical',
  invalid = false,
  disabled = false,
  style,
  entrance = 'rise',
}: FieldProps) {
  const chosenDirection = pickFieldDirection(orientation)
  const disabledLook = pickFieldDisabledLook(disabled)
  const fieldInvalid: FieldInvalid = { isInvalid: invalid }
  const fieldStyle = [chosenDirection, disabledLook, style]

  return (
    <Entrance preset={entrance} style={fieldStyle}>
      <sharedFieldInvalid.Provider value={fieldInvalid}>
        <View
          accessibilityRole="group"
          accessibilityState={{ disabled }}
          style={fieldStyle}
        >
          {children}
        </View>
      </sharedFieldInvalid.Provider>
    </Entrance>
  )
}

interface FieldContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function FieldContent({ children, style }: FieldContentProps) {
  return <View style={[looks.details, style]}>{children}</View>
}

interface FieldLabelProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

export function FieldLabel({ children, style }: FieldLabelProps) {
  const markedColor = useMarkedColor()

  return <Text style={[looks.label, markedColor, style]}>{children}</Text>
}

interface FieldTitleProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

export function FieldTitle({ children, style }: FieldTitleProps) {
  const markedColor = useMarkedColor()

  return <Text style={[looks.label, markedColor, style]}>{children}</Text>
}

interface FieldDescriptionProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

export function FieldDescription({ children, style }: FieldDescriptionProps) {
  const markedColor = useMarkedColor()

  return <Text style={[looks.description, markedColor, style]}>{children}</Text>
}

interface FieldSeparatorLabelProps {
  children: ReactNode
}

function FieldSeparatorLabel({ children }: FieldSeparatorLabelProps) {
  const isPlainWords = typeof children == 'string'

  if (isPlainWords) {
    return <Text style={looks.separatorWords}>{children}</Text>
  }

  return <View>{children}</View>
}

interface FieldSeparatorProps {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}

export function FieldSeparator({ children, style }: FieldSeparatorProps) {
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

interface FieldErrorProps {
  children?: ReactNode
  errors?: readonly (FieldErrorNote | null)[]
  style?: StyleProp<TextStyle>
}

export function FieldError({ children, errors, style }: FieldErrorProps) {
  const markedColor = useMarkedColor()
  const messages = listFieldErrorMessages(errors)
  const singleMessage = readSingleMessage(messages)

  const hasChildren = children != null

  if (hasChildren) {
    return (
      <Text accessibilityRole="alert" style={[looks.error, markedColor, style]}>
        {children}
      </Text>
    )
  }

  const isThereNoMessage = messages.length == 0

  if (isThereNoMessage) {
    return null
  }

  const isSingleMessage = singleMessage != null

  if (isSingleMessage) {
    return (
      <Text accessibilityRole="alert" style={[looks.error, markedColor, style]}>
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
    <View accessibilityRole="alert" style={looks.errorColumn}>
      {messages.map(showFieldErrorLine)}
    </View>
  )
}
