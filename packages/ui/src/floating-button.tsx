import { Pressable, StyleSheet, Text, View } from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

export type FloatingButtonSpan = 'full' | 'beside'

interface FloatingButtonProps {
  label: string
  onPress?: () => void
  secondaryLabel?: string
  onSecondaryPress?: () => void
  isDisabled?: boolean
  entrance?: EntrancePreset
}

interface PressedFace {
  pressed: boolean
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

function MainButton({ label, isDisabled, onPress }: MainButtonProps) {
  function pickPlateLook({ pressed }: PressedFace) {
    const isPressBlocked = isDisabled

    if (isPressBlocked) {
      return [looks.mainPlate, looks.disabled]
    }

    const isPressed = pressed

    if (isPressed) {
      return [looks.mainPlate, looks.mainPressed]
    }

    return looks.mainPlate
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      onPress={onPress}
      style={pickPlateLook}
    >
      <Text style={looks.mainLabel}>{label}</Text>
    </Pressable>
  )
}

function CompanionButton({ label, onPress }: CompanionButtonProps) {
  function pickPlateLook({ pressed }: PressedFace) {
    const isPressed = pressed

    if (isPressed) {
      return [looks.companionPlate, looks.companionPressed]
    }

    return looks.companionPlate
  }

  function pickLabelLook({ pressed }: PressedFace) {
    const isPressed = pressed

    if (isPressed) {
      return [looks.companionLabel, looks.companionLabelPressed]
    }

    return looks.companionLabel
  }

  function pickCompanionFace({ pressed }: PressedFace) {
    const labelLook = pickLabelLook({ pressed })

    return <Text style={labelLook}>{label}</Text>
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={pickPlateLook}
    >
      {pickCompanionFace}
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
  isDisabled = false,
  entrance = 'rise',
}: FloatingButtonProps) {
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
    <Entrance preset={entrance} style={looks.dock}>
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
    gap: theme.actionGap,
    paddingHorizontal: theme.dialogPadding,
    paddingVertical: theme.dialogGap,
    backgroundColor: theme.background,
    borderTopWidth: barBorderWidth,
    borderTopColor: theme.border,
  },
  mainPlate: {
    flex: mainFill,
    height: theme.controlHeightLarge,
    paddingHorizontal: theme.buttonPaddingLarge,
    borderRadius: theme.radiusMedium,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.primary,
  },
  mainPressed: {
    backgroundColor: theme.primaryPressed,
  },
  mainLabel: {
    color: theme.primaryForeground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  disabled: {
    opacity: theme.disabledOpacity,
  },
  companionPlate: {
    height: theme.controlHeightLarge,
    paddingHorizontal: theme.buttonPaddingHorizontal,
    borderRadius: theme.radiusMedium,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.transparent,
  },
  companionPressed: {
    backgroundColor: theme.accent,
  },
  companionLabel: {
    color: theme.primary,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  companionLabelPressed: {
    textDecorationLine: 'underline',
  },
})
