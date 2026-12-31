import type { ReactNode } from 'react'
import {
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { Text } from '../../words-and-labels/text/text'
import {
  FieldBox,
  FieldErrorNotes,
  type FieldErrorProps,
  type FieldProps,
  useIsFieldInvalid,
  useNameTheControl,
} from './parts'

interface FieldSetProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface FieldLegendProps {
  children: ReactNode
  variant?: 'legend' | 'label'
  style?: StyleProp<TextStyle>
}

interface FieldTextProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface FieldSeparatorProps {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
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
  let chosenLook: TextStyle = styles.legend

  if (variant == 'label') {
    chosenLook = styles.label
  }

  return <Text style={[chosenLook, style]}>{children}</Text>
}

export function FieldGroup({ children, style }: FieldSetProps) {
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
  let direction: ViewStyle = styles.stack

  if (orientation == 'horizontal') {
    direction = styles.row
  }

  return (
    <FieldBox
      invalid={invalid}
      disabled={disabled}
      entrance={entrance}
      style={[styles.fill, style]}
      boxStyle={[direction, disabled && styles.disabled]}
    >
      {children}
    </FieldBox>
  )
}

export function FieldContent({ children, style }: FieldSetProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.details, style]}>{children}</View>
}

export function FieldLabel({ children, style }: FieldTextProps) {
  const styles = useStyles(createStyles)
  const isInvalid = useIsFieldInvalid()

  useNameTheControl(children)

  return (
    <Text style={[styles.label, isInvalid && styles.marked, style]}>
      {children}
    </Text>
  )
}

export function FieldTitle({ children, style }: FieldTextProps) {
  const styles = useStyles(createStyles)
  const isInvalid = useIsFieldInvalid()

  return (
    <Text style={[styles.label, isInvalid && styles.marked, style]}>
      {children}
    </Text>
  )
}

export function FieldDescription({ children, style }: FieldTextProps) {
  const styles = useStyles(createStyles)
  const isInvalid = useIsFieldInvalid()

  return (
    <Text style={[styles.description, isInvalid && styles.marked, style]}>
      {children}
    </Text>
  )
}

export function FieldSeparator({ children, style }: FieldSeparatorProps) {
  const styles = useStyles(createStyles)

  if (children == null) {
    return (
      <View style={[styles.separator, style]}>
        <View style={styles.rule} />
      </View>
    )
  }

  let words = <View>{children}</View>

  if (typeof children == 'string') {
    words = <Text style={styles.separatorWords}>{children}</Text>
  }

  return (
    <View style={[styles.separator, style]}>
      <View style={styles.rule} />
      {words}
      <View style={styles.rule} />
    </View>
  )
}

export function FieldError(settings: FieldErrorProps) {
  const styles = useStyles(createStyles)

  return (
    <FieldErrorNotes
      {...settings}
      lineStyle={styles.error}
      columnStyle={styles.errorColumn}
      invalidStyle={styles.marked}
    />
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
    // In an invalid Field, every line of words turns this colour.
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

prepareStyles(createStyles)
