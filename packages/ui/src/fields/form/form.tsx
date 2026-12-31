import type { ReactNode } from 'react'
import {
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import { FormMessageWords, useFormField } from './parts'

export { FormControl, FormField, useFormField } from './parts'

interface FormProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface FormItemProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface FormLabelProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface FormWordsProps {
  children?: ReactNode
  style?: StyleProp<TextStyle>
}

export function Form({ children, style, entrance }: FormProps) {
  const styles = useStyles(createStyles)

  return (
    <Entrance preset={entrance} style={[styles.column, style]}>
      <View style={[styles.column, styles.rows]}>{children}</View>
    </Entrance>
  )
}

export function FormItem({ children, style }: FormItemProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.item, style]}>{children}</View>
}

export function FormLabel({ children, style }: FormLabelProps) {
  const styles = useStyles(createStyles)
  const { error } = useFormField()

  return (
    <View style={styles.labelRow}>
      <Text style={[styles.label, style]}>{children}</Text>

      {error != null && (
        <Text accessibilityRole="alert" style={styles.labelError}>
          {error}
        </Text>
      )}
    </View>
  )
}

export function FormDescription({ children, style }: FormWordsProps) {
  const styles = useStyles(createStyles)

  if (children == null) {
    return null
  }

  return <Text style={[styles.description, style]}>{children}</Text>
}

export function FormMessage({ children, style }: FormWordsProps) {
  const styles = useStyles(createStyles)

  return (
    <FormMessageWords style={[styles.message, style]}>
      {children}
    </FormMessageWords>
  )
}

const FULL_WIDTH = '100%'

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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

  return styles
}

prepareStyles(createStyles)
