// How a toggle works. How it looks is in toggle.tsx.
import {
  type ComponentRef,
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
  type TextStyle,
  type View,
  type ViewStyle,
} from 'react-native'

import { readButtonTouch } from '../../buttons/button/touch'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useFadeScale, useReducedMotion } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { useSelectionMotion } from '../../hooks/use-selection-motion'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import { SharedToggleFillContext } from './fill'
import { type SpreadPlace, ToggleSpread } from './spread'

export type ToggleVariant = 'default' | 'outline'

export type ToggleSize = 'md' | 'sm' | 'lg'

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

export type ToggleProps = ToggleSettings & ToggleFace

interface ToggleButtonProps extends Omit<ToggleSettings, 'variant' | 'size'> {
  label?: string | undefined
  // The height and least width, which the entrance keeps free.
  sizeStyle: { height: number; minWidth: number }
  boxStyle: StyleProp<ViewStyle>
  heldStyle: StyleProp<ViewStyle>
  disabledStyle: StyleProp<ViewStyle>
  // Its color is also the one that spreads from a finger.
  fillStyle: ViewStyle & { backgroundColor: string }
  children: ReactNode
}

interface ToggleLabelProps {
  style: StyleProp<TextStyle>
  children: ReactNode
}

export function ToggleButton({
  pressed,
  defaultPressed = false,
  onPressedChange,
  disabled = false,
  label,
  style,
  entrance,
  sizeStyle,
  boxStyle,
  heldStyle,
  disabledStyle,
  fillStyle,
  children,
}: ToggleButtonProps) {
  const sharedFill = useContext(SharedToggleFillContext)
  const isFillShown = sharedFill == null || sharedFill.isTravelling == false
  const selectionMotion = useSelectionMotion()
  const isMotionReduced = useReducedMotion()
  const isRightToLeft = useRightToLeft()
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
  const fill = useAnimatedValue(readPressedFill(shownPressed))

  useEffect(
    function fadePressedPlate() {
      const fadeMilliseconds = 200 * fadeScale
      const fillTarget = readPressedFill(shownPressed)

      // A fade stops when its plate leaves the screen. Nobody sees the plate
      // while the shared fill travels, so it is ready for when it comes back.
      if (isFillShown == false) {
        fill.setValue(fillTarget)
        return
      }

      const fade = Animated.timing(fill, {
        toValue: fillTarget,
        duration: fadeMilliseconds,
        useNativeDriver: canUseNativeDriver(),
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
    if (disabled) {
      return
    }

    const nextPressed = shownPressed == false

    const isUncontrolled = pressed == null

    if (isUncontrolled) {
      setStoredPressed(nextPressed)
    }

    onPressedChange?.(nextPressed)
  }

  function pickChosenStyle({ pressed: isHeld }: { pressed: boolean }) {
    if (disabled) {
      return [boxStyle, disabledStyle, style]
    }

    if (isHeld) {
      return [boxStyle, heldStyle, style]
    }

    return [boxStyle, style]
  }

  const entranceSize = {
    height: sizeStyle.height,
    minWidth: sizeStyle.minWidth,
  }

  return (
    <Entrance preset={entrance} style={entranceSize}>
      <Pressable
        accessibilityLabel={label}
        accessibilityRole={pickToggleRole()}
        {...describeState(disabled, shownPressed)}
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
            color={fillStyle.backgroundColor}
            isOn={shownPressed}
            place={touchedPlace}
          />
        )}

        {isLiquid == false && isFillShown && (
          <Animated.View
            pointerEvents="none"
            style={[fillStyle, { opacity: fill }]}
          />
        )}
        {children}
      </Pressable>
    </Entrance>
  )
}

export function ToggleLabel({ style, children }: ToggleLabelProps) {
  if (typeof children == 'string') {
    return <Text style={style}>{children}</Text>
  }

  return children
}

export function pickTogglePressed(
  pressed: boolean | null,
  fallbackPressed: boolean,
): boolean {
  if (pressed == null) {
    return fallbackPressed
  }

  return pressed
}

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
    return { 'aria-disabled': disabled }
  }

  return { 'aria-disabled': disabled, 'aria-selected': isPressed }
}

function readPressedFill(isPressed: boolean): number {
  if (isPressed) {
    return 1
  }

  return 0
}
