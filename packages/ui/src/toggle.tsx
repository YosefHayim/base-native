import {
  type ComponentRef,
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  type AccessibilityRole,
  Animated,
  type GestureResponderEvent,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  type View,
  type ViewStyle,
} from 'react-native'
import { readButtonTouch } from './button-touch'
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import { useIsRightToLeft } from './moving-marker'
import { Text } from './text'
import { type SpreadPlace, ToggleSpread } from './toggle-spread'
import { useFadeScale, useReducedMotion } from './use-reduced-motion'
import { useSelectionMotion } from './use-selection-motion'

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
  const selectionMotion = useSelectionMotion()
  const isMotionReduced = useReducedMotion()
  const isRightToLeft = useIsRightToLeft()
  const toggleNode = useRef<ComponentRef<typeof View>>(null)
  const [touchedPlace, setTouchedPlace] = useState<SpreadPlace | null>(null)

  // In a group with one choice the fill travels between the toggles instead.
  const isLiquid =
    selectionMotion == 'liquid' &&
    isMotionReduced == false &&
    sharedFill == null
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

      // A fade stops when its plate leaves the screen. Nobody sees the plate
      // while the shared fill travels, so it is ready for when it comes back.
      if (isFillShown == false) {
        fill.setValue(fillTarget)
        return
      }

      const fade = Animated.timing(fill, {
        toValue: fillTarget,
        duration: fadeMilliseconds,
        useNativeDriver: isWeb == false,
      })

      fade.start()
    },
    [fadeScale, fill, isFillShown, shownPressed],
  )

  function handlePressIn(event: GestureResponderEvent) {
    sharedFill?.onPressIn()

    const frame = toggleNode.current?.getBoundingClientRect()

    if (isLiquid == false || frame == null) {
      return
    }

    const { width, height } = frame
    const touch = readButtonTouch({ event, frame, isRightToLeft })

    // A press from the keyboard has no place, so the color starts in the middle.
    setTouchedPlace({
      start: touch?.across ?? width / 2,
      top: (touch?.down ?? 0.5) * height,
      width,
      height,
    })
  }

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
        accessibilityState={describeState(disabled, shownPressed)}
        aria-pressed={shownPressed}
        disabled={disabled}
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={sharedFill?.onPressOut}
        ref={toggleNode}
        style={pickChosenStyle}
      >
        {isLiquid && (
          <ToggleSpread
            color={looks.fill.backgroundColor}
            isOn={shownPressed}
            place={touchedPlace}
          />
        )}

        {isLiquid == false && isFillShown && (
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

// And "selected" isn't allowed for a button there.
function describeState(disabled: boolean, isPressed: boolean) {
  if (Platform.OS == 'web') {
    return { disabled }
  }

  return { disabled, selected: isPressed }
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    plate: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.actionGap,
      borderRadius: design.radiusMedium,
      overflow: 'hidden',
    },
    held: {
      transform: [{ scale: 0.98 }],
    },
    sizeDefault: {
      height: design.controlHeight,
      minWidth: design.controlHeight,
      paddingHorizontal: design.buttonPaddingHorizontal,
    },
    sizeSmall: {
      height: design.controlHeightSmall,
      minWidth: design.controlHeightSmall,
      paddingHorizontal: design.buttonPaddingSmall,
    },
    sizeLarge: {
      height: design.controlHeightLarge,
      minWidth: design.controlHeightLarge,
      paddingHorizontal: design.buttonPaddingHorizontal,
    },
    defaultOff: {
      backgroundColor: design.transparent,
    },
    outlineOff: {
      backgroundColor: design.transparent,
      borderWidth: OUTLINE_BORDER_WIDTH,
      borderColor: design.border,
    },
    fill: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      backgroundColor: design.secondary,
    },
    label: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    disabled: {
      opacity: design.disabledOpacity,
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
