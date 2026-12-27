import type { ReactNode } from 'react'
import {
  ActivityIndicator,
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import { Text } from './text'

import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

type ScreenButtonVariant = 'main' | 'outline' | 'quiet' | 'danger'

interface ScreenButtonProps {
  label: string
  variant?: ScreenButtonVariant
  // Stands before the words, such as a company's sign.
  sign?: ReactNode
  isWaiting?: boolean
  disabled?: boolean
  onPress?: (() => void) | undefined
}

const waitingColors = {
  main: 'primaryForeground',
  outline: 'foreground',
  quiet: 'foreground',
  danger: 'destructiveForeground',
} as const satisfies Record<ScreenButtonVariant, keyof Theme>

export function ScreenButton({
  label,
  variant = 'main',
  sign,
  isWaiting = false,
  disabled = false,
  onPress,
}: ScreenButtonProps) {
  const theme = useTheme()
  const looks = useLooks(describeLooks)
  const isClosed = disabled || isWaiting

  const plateLooks = {
    main: looks.mainPlate,
    outline: looks.outlinePlate,
    quiet: looks.quietPlate,
    danger: looks.dangerPlate,
  }

  const labelLooks = {
    main: looks.mainLabel,
    outline: looks.outlineLabel,
    quiet: looks.quietLabel,
    danger: looks.dangerLabel,
  }

  function pickPlateLook({ pressed }: PressableStateCallbackType) {
    return [
      looks.plate,
      plateLooks[variant],
      pressed && looks.pressed,
      disabled && looks.closed,
    ]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ busy: isWaiting, disabled: isClosed }}
      disabled={isClosed}
      style={pickPlateLook}
      onPress={onPress}
    >
      {/* The words keep their place while waiting, so the button never changes size. */}
      <View style={[looks.inside, isWaiting && looks.hidden]}>
        {sign}
        <Text style={[looks.label, labelLooks[variant]]}>{label}</Text>
      </View>

      {isWaiting && (
        <View style={looks.waiting}>
          <ActivityIndicator color={theme[waitingColors[variant]]} />
        </View>
      )}
    </Pressable>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    plate: {
      minHeight: 52,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 8,
      paddingHorizontal: 20,
      borderWidth: 1,
      borderColor: theme.transparent,
      borderRadius: theme.radiusLarge,
      borderCurve: 'continuous',
    },
    mainPlate: {
      backgroundColor: theme.primary,
    },
    outlinePlate: {
      borderColor: theme.border,
      backgroundColor: theme.background,
    },
    quietPlate: {
      backgroundColor: theme.transparent,
    },
    dangerPlate: {
      backgroundColor: theme.destructive,
    },
    pressed: {
      opacity: 0.8,
    },
    closed: {
      opacity: theme.disabledOpacity,
    },
    inside: {
      maxWidth: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    hidden: {
      opacity: 0,
    },
    waiting: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    label: {
      flexShrink: 1,
      fontSize: 16,
      fontWeight: '600',
      lineHeight: 20,
      textAlign: 'center',
    },
    mainLabel: {
      color: theme.primaryForeground,
    },
    outlineLabel: {
      color: theme.foreground,
    },
    quietLabel: {
      color: theme.foreground,
    },
    dangerLabel: {
      color: theme.destructiveForeground,
    },
  })

  return looks
}

prepareLooks(describeLooks)
