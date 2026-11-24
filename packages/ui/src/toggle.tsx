import { type ReactNode, useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  type ViewStyle,
} from 'react-native'
import { theme } from './theme'

export function pickTogglePressed(
  pressed: boolean | null,
  fallbackPressed: boolean,
): boolean {
  const isPressedMissing = pressed == null

  if (isPressedMissing) {
    return fallbackPressed
  }

  return pressed
}

type ToggleVariant = 'default' | 'outline'

type ToggleSize = 'default' | 'sm' | 'lg'

const OUTLINE_BORDER_WIDTH = 1

const looks = StyleSheet.create({
  plate: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.actionGap,
    borderRadius: theme.radiusMedium,
  },
  sizeDefault: {
    height: theme.controlHeight,
    minWidth: theme.controlHeight,
    paddingHorizontal: theme.buttonPaddingHorizontal,
  },
  sizeSmall: {
    height: theme.controlHeightSmall,
    minWidth: theme.controlHeightSmall,
    paddingHorizontal: theme.buttonPaddingSmall,
  },
  sizeLarge: {
    height: theme.controlHeightLarge,
    minWidth: theme.controlHeightLarge,
    paddingHorizontal: theme.buttonPaddingHorizontal,
  },
  defaultOff: {
    backgroundColor: theme.transparent,
  },
  defaultOn: {
    backgroundColor: theme.accent,
  },
  outlineOff: {
    backgroundColor: theme.transparent,
    borderWidth: OUTLINE_BORDER_WIDTH,
    borderColor: theme.border,
  },
  outlineOn: {
    backgroundColor: theme.accent,
    borderWidth: OUTLINE_BORDER_WIDTH,
    borderColor: theme.border,
  },
  label: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  disabled: {
    opacity: theme.disabledOpacity,
  },
})

type TogglePlate =
  | (typeof looks)['defaultOff']
  | (typeof looks)['defaultOn']
  | (typeof looks)['outlineOff']
  | (typeof looks)['outlineOn']

type ToggleSizeLook =
  | (typeof looks)['sizeDefault']
  | (typeof looks)['sizeSmall']
  | (typeof looks)['sizeLarge']

function pickDefaultPlate(isPressed: boolean): TogglePlate {
  const isOn = isPressed

  if (isOn) {
    return looks.defaultOn
  }

  return looks.defaultOff
}

function pickOutlinePlate(isPressed: boolean): TogglePlate {
  const isOn = isPressed

  if (isOn) {
    return looks.outlineOn
  }

  return looks.outlineOff
}

function pickTogglePlate(
  variant: ToggleVariant,
  isPressed: boolean,
): TogglePlate {
  switch (variant) {
    case 'default':
      return pickDefaultPlate(isPressed)

    case 'outline':
      return pickOutlinePlate(isPressed)
  }
}

function pickToggleSize(size: ToggleSize): ToggleSizeLook {
  switch (size) {
    case 'default':
      return looks.sizeDefault

    case 'sm':
      return looks.sizeSmall

    case 'lg':
      return looks.sizeLarge
  }
}

interface ToggleLabelProps {
  children: ReactNode
}

function ToggleLabel({ children }: ToggleLabelProps) {
  const isStringChild = typeof children == 'string'

  if (isStringChild) {
    return <Text style={looks.label}>{children}</Text>
  }

  return children
}

interface ToggleProps {
  pressed?: boolean
  defaultPressed?: boolean
  onPressedChange?: (pressed: boolean) => void
  variant?: ToggleVariant
  size?: ToggleSize
  disabled?: boolean
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function Toggle({
  pressed,
  defaultPressed = false,
  onPressedChange,
  variant = 'default',
  size = 'default',
  disabled = false,
  children,
  style,
}: ToggleProps) {
  const [storedPressed, setStoredPressed] = useState(defaultPressed)
  const pressedOrNull = pressed ?? null
  const shownPressed = pickTogglePressed(pressedOrNull, storedPressed)
  const sizeLook = pickToggleSize(size)
  const plate = pickTogglePlate(variant, shownPressed)

  function handlePress() {
    const isPressBlocked = disabled

    if (isPressBlocked) {
      return
    }

    const nextPressed = shownPressed == false

    const isUncontrolled = pressed == null

    if (isUncontrolled) {
      setStoredPressed(nextPressed)
    }

    const isMissingChange = onPressedChange == null

    if (isMissingChange) {
      return
    }

    onPressedChange(nextPressed)
  }

  function pickChosenStyle() {
    const isToggleDisabled = disabled

    if (isToggleDisabled) {
      return [looks.plate, sizeLook, plate, looks.disabled, style]
    }

    return [looks.plate, sizeLook, plate, style]
  }

  const chosenStyle = pickChosenStyle()

  return (
    <Pressable
      accessibilityRole="togglebutton"
      accessibilityState={{ disabled, selected: shownPressed }}
      disabled={disabled}
      onPress={handlePress}
      style={chosenStyle}
    >
      <ToggleLabel>{children}</ToggleLabel>
    </Pressable>
  )
}
