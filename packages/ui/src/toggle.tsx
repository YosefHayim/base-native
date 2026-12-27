import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react'
import {
  type AccessibilityRole,
  Animated,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native'
import { Entrance, type EntrancePreset } from './entrance'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'
import { useFadeScale } from './use-reduced-motion'

type ToggleVariant = 'default' | 'outline'

type ToggleSize = 'md' | 'sm' | 'lg'

type TogglePlate = Looks['defaultOff'] | Looks['outlineOff']

type ToggleSizeLook =
  Looks['sizeDefault'] | Looks['sizeSmall'] | Looks['sizeLarge']

interface ToggleFaceProps {
  pressed: boolean
}

interface ToggleLabelProps {
  children: ReactNode
}

// Words name a toggle. An icon can't, so it needs a name for screen readers.
export type ToggleFace =
  { children: string; label?: string } | { children: ReactNode; label: string }

interface ToggleSettings {
  pressed?: boolean
  defaultPressed?: boolean
  onPressedChange?: (pressed: boolean) => void
  variant?: ToggleVariant
  size?: ToggleSize
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

type ToggleProps = ToggleSettings & ToggleFace

interface SharedToggleFill {
  isTravelling: boolean
  onPressIn: () => void
  onPressOut: () => void
}

// A group lends its toggles one fill. While it travels, theirs are hidden.
export const sharedToggleFill = createContext<SharedToggleFill | null>(null)

function ToggleLabel({ children }: ToggleLabelProps) {
  const looks = useLooks(describeLooks)
  const isStringChild = typeof children == 'string'

  if (isStringChild) {
    return <Text style={looks.label}>{children}</Text>
  }

  return children
}

export function Toggle({
  pressed,
  defaultPressed = false,
  onPressedChange,
  variant = 'default',
  size = 'md',
  disabled = false,
  children,
  label,
  style,
  entrance,
}: ToggleProps) {
  const looks = useLooks(describeLooks)
  const sharedFill = useContext(sharedToggleFill)
  const isFillShown = sharedFill == null || sharedFill.isTravelling == false
  const [storedPressed, setStoredPressed] = useState(defaultPressed)
  const pressedOrNull = pressed ?? null
  const shownPressed = pickTogglePressed(pressedOrNull, storedPressed)
  const fadeScale = useFadeScale()
  const [fill] = useState(function createStoredFill() {
    return createPressedFill(shownPressed)
  })
  const sizeLook = pickToggleSize(size, looks)
  const plate = pickTogglePlate(variant, looks)

  useEffect(
    function fadePressedPlate() {
      const fadeMilliseconds = 200 * fadeScale
      const fillTarget = readPressedFill(shownPressed)
      const isWeb = Platform.OS == 'web'

      const fade = Animated.timing(fill, {
        toValue: fillTarget,
        duration: fadeMilliseconds,
        useNativeDriver: isWeb == false,
      })

      fade.start()
    },
    [fadeScale, fill, shownPressed],
  )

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

  function pickChosenStyle({ pressed: isHeld }: ToggleFaceProps) {
    if (disabled) {
      return [looks.plate, sizeLook, plate, looks.disabled, style]
    }

    if (isHeld) {
      return [looks.plate, sizeLook, plate, looks.held, style]
    }

    return [looks.plate, sizeLook, plate, style]
  }

  const entranceSize = {
    height: sizeLook.height,
    minWidth: sizeLook.minWidth,
  }

  return (
    <Entrance preset={entrance} style={entranceSize}>
      <Pressable
        accessibilityLabel={label}
        accessibilityRole={pickToggleRole()}
        accessibilityState={{ disabled, selected: shownPressed }}
        aria-pressed={shownPressed}
        disabled={disabled}
        onPress={handlePress}
        onPressIn={sharedFill?.onPressIn}
        onPressOut={sharedFill?.onPressOut}
        style={pickChosenStyle}
      >
        {isFillShown && (
          <Animated.View
            pointerEvents="none"
            style={[looks.fill, { opacity: fill }]}
          />
        )}
        <ToggleLabel>{children}</ToggleLabel>
      </Pressable>
    </Entrance>
  )
}

const OUTLINE_BORDER_WIDTH = 1

// Browsers don't know a toggle button. There it is a button that is pressed.
function pickToggleRole(): AccessibilityRole {
  if (Platform.OS == 'web') {
    return 'button'
  }

  return 'togglebutton'
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    plate: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.actionGap,
      borderRadius: theme.radiusMedium,
      overflow: 'hidden',
    },
    held: {
      transform: [{ scale: 0.98 }],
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
    outlineOff: {
      backgroundColor: theme.transparent,
      borderWidth: OUTLINE_BORDER_WIDTH,
      borderColor: theme.border,
    },
    fill: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      backgroundColor: theme.secondary,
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

  return looks
}

type Looks = ReturnType<typeof describeLooks>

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

function pickTogglePlate(variant: ToggleVariant, looks: Looks): TogglePlate {
  switch (variant) {
    case 'default':
      return looks.defaultOff

    case 'outline':
      return looks.outlineOff
  }
}

function readPressedFill(isPressed: boolean): number {
  const isOn = isPressed

  if (isOn) {
    return 1
  }

  return 0
}

function createPressedFill(startPressed: boolean) {
  const startFill = readPressedFill(startPressed)

  return new Animated.Value(startFill)
}

function pickToggleSize(size: ToggleSize, looks: Looks): ToggleSizeLook {
  switch (size) {
    case 'md':
      return looks.sizeDefault

    case 'sm':
      return looks.sizeSmall

    case 'lg':
      return looks.sizeLarge
  }
}

prepareLooks(describeLooks)
