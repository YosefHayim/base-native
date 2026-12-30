import { useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'

export type FloatingButtonSpan = 'full' | 'beside'

interface FloatingButtonProps {
  label: string
  onPress?: () => void
  secondaryLabel?: string
  onSecondaryPress?: () => void
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface MainButtonProps {
  label: string
  isDisabled: boolean
  onPress: () => void
}

interface CompanionButtonProps {
  label: string
  onPress: () => void
}

interface CompanionSlotProps {
  label: string | null
  span: FloatingButtonSpan
  onPress: () => void
}

export function pickFloatingButtonSpan(
  secondaryLabel: string | null,
): FloatingButtonSpan {
  if (secondaryLabel == null) {
    return 'full'
  }

  const trimmedLabel = secondaryLabel.trim()

  if (trimmedLabel.length == 0) {
    return 'full'
  }

  return 'beside'
}

function pickMainPlate(
  isDisabled: boolean,
  isPressed: boolean,
  styles: Styles,
) {
  if (isDisabled) {
    return [styles.mainPlate, styles.disabled]
  }

  if (isPressed) {
    return [styles.mainPlate, styles.mainPressed]
  }

  return styles.mainPlate
}

function pickCompanionPlate(isPressed: boolean, styles: Styles) {
  if (isPressed) {
    return [styles.companionPlate, styles.companionPressed]
  }

  return styles.companionPlate
}

function pickCompanionLabel(isPressed: boolean, styles: Styles) {
  if (isPressed) {
    return [styles.companionLabel, styles.companionLabelPressed]
  }

  return styles.companionLabel
}

function MainButton({ label, isDisabled, onPress }: MainButtonProps) {
  const styles = useStyles(createStyles)
  const [isPressed, setIsPressed] = useState(false)
  const plateLook = pickMainPlate(isDisabled, isPressed, styles)

  function handlePressIn() {
    if (isDisabled) {
      return
    }

    setIsPressed(true)
  }

  function handlePressOut() {
    setIsPressed(false)
  }

  return (
    <Pressable
      accessibilityRole="button"
      aria-disabled={isDisabled}
      disabled={isDisabled}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={plateLook}
    >
      <Text numberOfLines={1} style={styles.mainLabel}>
        {label}
      </Text>
    </Pressable>
  )
}

function CompanionButton({ label, onPress }: CompanionButtonProps) {
  const styles = useStyles(createStyles)
  const [isPressed, setIsPressed] = useState(false)
  const plateLook = pickCompanionPlate(isPressed, styles)
  const labelLook = pickCompanionLabel(isPressed, styles)

  function handlePressIn() {
    setIsPressed(true)
  }

  function handlePressOut() {
    setIsPressed(false)
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={plateLook}
    >
      <Text numberOfLines={1} style={labelLook}>
        {label}
      </Text>
    </Pressable>
  )
}

function CompanionSlot({ label, span, onPress }: CompanionSlotProps) {
  if (span == 'full') {
    return null
  }

  if (label == null) {
    return null
  }

  return <CompanionButton label={label} onPress={onPress} />
}

export function FloatingButton({
  label,
  onPress,
  secondaryLabel,
  onSecondaryPress,
  disabled: isDisabled = false,
  style,
  entrance,
}: FloatingButtonProps) {
  const styles = useStyles(createStyles)
  const companionLabel = secondaryLabel ?? null
  const span = pickFloatingButtonSpan(companionLabel)

  function handleMainPress() {
    if (isDisabled) {
      return
    }

    if (onPress == null) {
      return
    }

    onPress()
  }

  function handleCompanionPress() {
    if (onSecondaryPress == null) {
      return
    }

    onSecondaryPress()
  }

  return (
    <Entrance preset={entrance} style={[styles.dock, style]}>
      <View style={styles.bar}>
        <CompanionSlot
          label={companionLabel}
          onPress={handleCompanionPress}
          span={span}
        />
        <MainButton
          isDisabled={isDisabled}
          label={label}
          onPress={handleMainPress}
        />
      </View>
    </Entrance>
  )
}

const dockLayer = 2

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    dock: {
      position: 'absolute',
      bottom: 0,
      start: 0,
      end: 0,
      zIndex: dockLayer,
    },
    bar: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
      paddingHorizontal: design.dialogPadding,
      paddingVertical: design.dialogGap,
      backgroundColor: design.background,
      borderTopWidth: 1,
      borderTopColor: design.border,
    },
    mainPlate: {
      flex: 1,
      height: design.controlHeightLarge,
      paddingHorizontal: design.buttonPaddingLarge,
      borderRadius: design.radiusMedium,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: design.primary,
    },
    mainPressed: {
      backgroundColor: design.primaryPressed,
    },
    mainLabel: {
      color: design.primaryForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    companionPlate: {
      flexShrink: 1,
      height: design.controlHeightLarge,
      paddingHorizontal: design.buttonPaddingHorizontal,
      borderRadius: design.radiusMedium,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: design.transparent,
    },
    companionPressed: {
      backgroundColor: design.accent,
    },
    companionLabel: {
      color: design.primaryInk,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    companionLabelPressed: {
      textDecorationLine: 'underline',
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

prepareStyles(createStyles)
