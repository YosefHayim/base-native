import { useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { Entrance, type EntrancePreset } from '../motion/entrance'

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
  const isSecondaryMissing = secondaryLabel == null

  if (isSecondaryMissing) {
    return 'full'
  }

  const trimmedLabel = secondaryLabel.trim()
  const isSecondaryBlank = trimmedLabel.length == 0

  if (isSecondaryBlank) {
    return 'full'
  }

  return 'beside'
}

function pickMainPlate(isDisabled: boolean, isPressed: boolean, looks: Looks) {
  const isPressBlocked = isDisabled

  if (isPressBlocked) {
    return [looks.mainPlate, looks.disabled]
  }

  const isDown = isPressed

  if (isDown) {
    return [looks.mainPlate, looks.mainPressed]
  }

  return looks.mainPlate
}

function pickCompanionPlate(isPressed: boolean, looks: Looks) {
  const isDown = isPressed

  if (isDown) {
    return [looks.companionPlate, looks.companionPressed]
  }

  return looks.companionPlate
}

function pickCompanionLabel(isPressed: boolean, looks: Looks) {
  const isDown = isPressed

  if (isDown) {
    return [looks.companionLabel, looks.companionLabelPressed]
  }

  return looks.companionLabel
}

function MainButton({ label, isDisabled, onPress }: MainButtonProps) {
  const looks = useLooks(describeLooks)
  const [isPressed, setIsPressed] = useState(false)
  const plateLook = pickMainPlate(isDisabled, isPressed, looks)

  function handlePressIn() {
    const isPressBlocked = isDisabled

    if (isPressBlocked) {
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
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={plateLook}
    >
      <Text numberOfLines={1} style={looks.mainLabel}>
        {label}
      </Text>
    </Pressable>
  )
}

function CompanionButton({ label, onPress }: CompanionButtonProps) {
  const looks = useLooks(describeLooks)
  const [isPressed, setIsPressed] = useState(false)
  const plateLook = pickCompanionPlate(isPressed, looks)
  const labelLook = pickCompanionLabel(isPressed, looks)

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
  const isFull = span == 'full'

  if (isFull) {
    return null
  }

  const isLabelMissing = label == null

  if (isLabelMissing) {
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
  const looks = useLooks(describeLooks)
  const companionLabel = secondaryLabel ?? null
  const span = pickFloatingButtonSpan(companionLabel)

  function handleMainPress() {
    const isPressBlocked = isDisabled

    if (isPressBlocked) {
      return
    }

    const isMissingPress = onPress == null

    if (isMissingPress) {
      return
    }

    onPress()
  }

  function handleCompanionPress() {
    const isMissingPress = onSecondaryPress == null

    if (isMissingPress) {
      return
    }

    onSecondaryPress()
  }

  return (
    <Entrance preset={entrance} style={[looks.dock, style]}>
      <View style={looks.bar}>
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

const barBorderWidth = 1
const dockLayer = 2
const mainFill = 1

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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
      borderTopWidth: barBorderWidth,
      borderTopColor: design.border,
    },
    mainPlate: {
      flex: mainFill,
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

  return looks
}

type Looks = ReturnType<typeof describeLooks>

prepareLooks(describeLooks)
