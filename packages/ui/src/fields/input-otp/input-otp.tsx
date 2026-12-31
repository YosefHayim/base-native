import type { ReactNode } from 'react'
import {
  Animated,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import { drawFocusRing } from '../../design/design/design'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { Text } from '../../words-and-labels/text/text'
import { CodeField, type InputOTPProps, useCodeSlot } from './parts'
import { CodeSign } from './sign'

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
  const design = useDesign()
  const slot = useCodeSlot(index)

  return (
    <View
      style={[
        styles.slot,
        slot.isActive && styles.slotActive,
        slot.isActive && slot.isSuccess && styles.slotActiveSuccess,
        slot.isInvalid && styles.slotInvalid,
        style,
      ]}
    >
      <Animated.View style={[styles.glow, slot.light.glow]} />
      <Animated.View style={[styles.successEdge, slot.light.edge]} />

      {slot.character != null && (
        <Animated.View style={slot.light.character}>
          <Text style={styles.character}>{slot.character}</Text>
        </Animated.View>
      )}

      <CodeSign
        index={index}
        color={design.background}
        style={[styles.sign, slot.isInvalid && styles.signInvalid]}
      />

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
const SIGN_SIDE = 20
const SUCCESS_COLOR = '#16a34a'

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
    slotActiveSuccess: {
      boxShadow: drawFocusRing({ ...design, focusRing: SUCCESS_COLOR }),
    },
    // The light of a right code, over the border of the slot.
    glow: {
      ...StyleSheet.absoluteFill,
      borderRadius: design.radiusMedium,
      backgroundColor: SUCCESS_COLOR,
    },
    successEdge: {
      ...StyleSheet.absoluteFill,
      margin: -1,
      borderWidth: 1,
      borderColor: SUCCESS_COLOR,
      borderRadius: design.radiusMedium,
    },
    sign: {
      position: 'absolute',
      top: -SIGN_SIDE / 2,
      end: -SIGN_SIDE / 2,
      width: SIGN_SIDE,
      height: SIGN_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: SIGN_SIDE / 2,
      backgroundColor: SUCCESS_COLOR,
    },
    signInvalid: {
      backgroundColor: design.destructiveInk,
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
