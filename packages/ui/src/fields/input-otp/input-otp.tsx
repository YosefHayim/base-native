import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { drawFocusRing } from '../../design/design/design'
import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { Text } from '../../words-and-labels/text/text'
import { CodeField, type InputOTPProps, useCodeSlot } from './parts'

interface InputOTPGroupProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface InputOTPSlotProps {
  index: number
  style?: StyleProp<ViewStyle>
}

interface InputOTPSeparatorProps {
  style?: StyleProp<ViewStyle>
}

export function InputOTP({ style, ...settings }: InputOTPProps) {
  const styles = useStyles(createStyles)

  return (
    <CodeField
      {...settings}
      frameStyle={styles.field}
      style={[styles.field, settings.disabled && styles.disabled, style]}
      slotsStyle={styles.slots}
    />
  )
}

export function InputOTPGroup({ children, style }: InputOTPGroupProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.group, style]}>{children}</View>
}

export function InputOTPSlot({ index, style }: InputOTPSlotProps) {
  const styles = useStyles(createStyles)
  const slot = useCodeSlot(index)

  return (
    <View
      style={[
        styles.slot,
        slot.isActive && styles.slotActive,
        slot.isSuccess && styles.slotSuccess,
        slot.isInvalid && styles.slotInvalid,
        style,
      ]}
    >
      {slot.character != null && (
        <Text style={styles.character}>{slot.character}</Text>
      )}

      {slot.showsCaret && (
        <View style={styles.caretFrame}>
          <View style={styles.caret} />
        </View>
      )}
    </View>
  )
}

export function InputOTPSeparator({ style }: InputOTPSeparatorProps) {
  const styles = useStyles(createStyles)

  return <View accessible={false} style={[styles.separator, style]} />
}

const CARET_HEIGHT = 16
const SEPARATOR_WIDTH = 8
const SLOT_GAP = 4
const SUCCESS_BORDER_COLOR = '#16a34a'

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    field: {
      position: 'relative',
      alignSelf: 'flex-start',
    },
    slots: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    group: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SLOT_GAP,
    },
    slot: {
      position: 'relative',
      width: design.controlHeight,
      height: design.controlHeight,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
    },
    slotActive: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    slotInvalid: {
      borderColor: design.destructive,
    },
    slotSuccess: {
      borderColor: SUCCESS_BORDER_COLOR,
    },
    character: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    caretFrame: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      alignItems: 'center',
      justifyContent: 'center',
    },
    caret: {
      width: 1,
      height: CARET_HEIGHT,
      backgroundColor: design.foreground,
    },
    separator: {
      width: SEPARATOR_WIDTH,
      height: 1,
      backgroundColor: design.border,
    },
  })

  return styles
}

prepareStyles(createStyles)
