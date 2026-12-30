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
  StyleSheet,
  type TextStyle,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { tieNoteToField } from './field-note'
import { SharedFieldWords } from './field-words'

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

type FieldDirection = Styles['stack'] | Styles['row']
type FieldLegendLook = Styles['legend'] | Styles['label']
type MarkedColor = Styles['marked'] | null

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
  const styles = useStyles(createStyles)

  return <View style={[styles.set, style]}>{children}</View>
}

export function FieldLegend({
  children,
  style,
  variant = 'legend',
}: FieldLegendProps) {
  const styles = useStyles(createStyles)
  const chosenLook = pickFieldLegendLook(variant, styles)

  return <Text style={[chosenLook, style]}>{children}</Text>
}

export function FieldGroup({ children, style }: FieldGroupProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.group, style]}>{children}</View>
}

export function Field({
  children,
  orientation = 'vertical',
  invalid = false,
  disabled = false,
  style,
  entrance,
}: FieldProps) {
  const styles = useStyles(createStyles)
  const chosenDirection = pickFieldDirection(orientation, styles)
  const disabledLook = disabled && styles.disabled
  const fieldRef = useRef<ViewInstance | null>(null)
  const fieldInvalid: FieldInvalid = { isInvalid: invalid, fieldRef }
  const fieldStyle = [chosenDirection, disabledLook]
  const [labelWords, tellLabelWords] = useState<string>()

  return (
    <Entrance preset={entrance} style={[styles.fill, style]}>
      <SharedFieldInvalid value={fieldInvalid}>
        <View
          accessibilityRole="group"
          aria-disabled={disabled}
          ref={fieldRef}
          style={fieldStyle}
        >
          <SharedFieldWords value={{ labelWords, tellLabelWords }}>
            {children}
          </SharedFieldWords>
        </View>
      </SharedFieldInvalid>
    </Entrance>
  )
}

export function FieldContent({ children, style }: FieldContentProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.details, style]}>{children}</View>
}

export function FieldLabel({ children, style }: FieldLabelProps) {
  const styles = useStyles(createStyles)
  const markedColor = useMarkedColor()
  const { tellLabelWords } = useContext(SharedFieldWords)

  useEffect(
    function nameTheControl() {
      if (typeof children != 'string') {
        return
      }

      tellLabelWords(children)

      return function forgetWords() {
        tellLabelWords(undefined)
      }
    },
    [children, tellLabelWords],
  )

  return <Text style={[styles.label, markedColor, style]}>{children}</Text>
}

export function FieldTitle({ children, style }: FieldTitleProps) {
  const styles = useStyles(createStyles)
  const markedColor = useMarkedColor()

  return <Text style={[styles.label, markedColor, style]}>{children}</Text>
}

export function FieldDescription({ children, style }: FieldDescriptionProps) {
  const styles = useStyles(createStyles)
  const markedColor = useMarkedColor()

  return (
    <Text style={[styles.description, markedColor, style]}>{children}</Text>
  )
}

function FieldSeparatorLabel({ children }: FieldSeparatorLabelProps) {
  const styles = useStyles(createStyles)

  if (typeof children == 'string') {
    return <Text style={styles.separatorWords}>{children}</Text>
  }

  return <View>{children}</View>
}

export function FieldSeparator({ children, style }: FieldSeparatorProps) {
  const styles = useStyles(createStyles)
  // The row keeps flex on the width, so the line does not grow taller.
  if (children != null) {
    return (
      <View style={[styles.separator, style]}>
        <View style={styles.rule} />
        <FieldSeparatorLabel>{children}</FieldSeparatorLabel>
        <View style={styles.rule} />
      </View>
    )
  }

  return (
    <View style={[styles.separator, style]}>
      <View style={styles.rule} />
    </View>
  )
}

export function FieldError({ children, errors, style }: FieldErrorProps) {
  const styles = useStyles(createStyles)
  const markedColor = useMarkedColor()
  const messages = listFieldErrorMessages(errors)
  const singleMessage = readSingleMessage(messages)

  const errorId = useId()
  const { fieldRef } = useContext(SharedFieldInvalid)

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
        style={[styles.error, markedColor, style]}
      >
        {children}
      </Text>
    )
  }

  if (isThereNoMessage) {
    return null
  }

  if (singleMessage != null) {
    return (
      <Text
        accessibilityRole="alert"
        nativeID={errorId}
        style={[styles.error, markedColor, style]}
      >
        {singleMessage}
      </Text>
    )
  }

  function showFieldErrorLine(message: string) {
    return (
      <Text key={message} style={[styles.error, markedColor, style]}>
        {message}
      </Text>
    )
  }

  return (
    <View
      accessibilityRole="alert"
      nativeID={errorId}
      style={styles.errorColumn}
    >
      {messages.map(showFieldErrorLine)}
    </View>
  )
}
const FIELD_FONT_WEIGHT = '500' as const

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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
      height: 1,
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

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickFieldDirection(
  orientation: FieldOrientation,
  styles: Styles,
): FieldDirection {
  switch (orientation) {
    case 'vertical':
      return styles.stack

    case 'horizontal':
      return styles.row

    case 'responsive':
      return styles.stack
  }
}

function pickFieldLegendLook(
  variant: FieldLegendVariant,
  styles: Styles,
): FieldLegendLook {
  switch (variant) {
    case 'legend':
      return styles.legend

    case 'label':
      return styles.label
  }
}

function useMarkedColor(): MarkedColor {
  const styles = useStyles(createStyles)
  const fieldInvalid = useContext(SharedFieldInvalid)

  if (fieldInvalid.isInvalid) {
    return styles.marked
  }

  return null
}

function listFieldErrorMessages(
  notes: readonly (FieldErrorNote | null)[] | undefined,
): string[] {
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

function readSingleMessage(messages: readonly string[]): string | null {
  if (messages.length != 1) {
    return null
  }

  const onlyMessage = messages[0]

  if (onlyMessage == null) {
    return null
  }

  return onlyMessage
}

// A View does not pass color down to its text.
const SharedFieldInvalid = createContext<FieldInvalid>({
  isInvalid: false,
  fieldRef: null,
})

prepareStyles(createStyles)
