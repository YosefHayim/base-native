import { Pressable, StyleSheet, Text } from 'react-native'

import { theme } from './theme'

type ButtonVariant = 'primary' | 'outline'

interface ButtonProps {
  label: string
  variant: ButtonVariant
  isDisabled: boolean
  onPress: () => void
}

function pickButtonLook(variant: ButtonVariant) {
  const isOutline = variant == 'outline'

  if (isOutline) {
    return {
      plate: looks.outlinePlate,
      pressed: looks.outlinePressed,
      label: looks.outlineLabel,
    }
  }

  return {
    plate: looks.primaryPlate,
    pressed: looks.primaryPressed,
    label: looks.primaryLabel,
  }
}

export function Button({ label, variant, isDisabled, onPress }: ButtonProps) {
  const chosenLook = pickButtonLook(variant)

  function handlePress() {
    const isPressBlocked = isDisabled

    if (isPressBlocked) {
      return
    }

    onPress()
  }

  function pickPressedLook({ pressed }: { pressed: boolean }) {
    const isPressBlocked = isDisabled

    if (isPressBlocked) {
      return [looks.plate, chosenLook.plate, looks.disabled]
    }

    const isPressed = pressed

    if (isPressed) {
      return [looks.plate, chosenLook.plate, chosenLook.pressed]
    }

    return [looks.plate, chosenLook.plate]
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      onPress={handlePress}
      style={pickPressedLook}
    >
      <Text style={[looks.label, chosenLook.label]}>{label}</Text>
    </Pressable>
  )
}

const looks = StyleSheet.create({
  plate: {
    height: theme.controlHeight,
    paddingHorizontal: theme.buttonPaddingHorizontal,
    borderRadius: theme.radiusMedium,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryPlate: {
    backgroundColor: theme.primary,
  },
  primaryPressed: {
    backgroundColor: theme.primaryPressed,
  },
  outlinePlate: {
    backgroundColor: theme.background,
    borderWidth: 1,
    borderColor: theme.border,
  },
  outlinePressed: {
    backgroundColor: theme.accent,
  },
  disabled: {
    opacity: theme.disabledOpacity,
  },
  label: {
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  primaryLabel: {
    color: theme.primaryForeground,
  },
  outlineLabel: {
    color: theme.foreground,
  },
})
