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
import { readButtonTouch } from '../buttons/button-touch'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useFadeScale, useReducedMotion } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useSelectionMotion } from '../hooks/use-selection-motion'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { type SpreadPlace, ToggleSpread } from './toggle-spread'

type ToggleVariant = 'default' | 'outline'

type ToggleSize = 'md' | 'sm' | 'lg'

type TogglePlate = Styles['defaultOff'] | Styles['outlineOff']

type ToggleSizeLook =
  Styles['sizeDefault'] | Styles['sizeSmall'] | Styles['sizeLarge']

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
export const SharedToggleFillContext = createContext<SharedToggleFill | null>(
  null,
)

function ToggleLabel({ children }: ToggleLabelProps) {
  const styles = useStyles(createStyles)

  if (typeof children == 'string') {
    return <Text style={styles.label}>{children}</Text>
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
  const styles = useStyles(createStyles)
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
  const sizeLook = pickToggleSize(size, styles)
  const plate = pickTogglePlate(variant, styles)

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

    if (onPressedChange == null) {
      return
    }

    onPressedChange(nextPressed)
  }

  function pickChosenStyle({ pressed: isHeld }: ToggleFaceProps) {
    if (disabled) {
      return [styles.plate, sizeLook, plate, styles.disabled, style]
    }

    if (isHeld) {
      return [styles.plate, sizeLook, plate, styles.held, style]
    }

    return [styles.plate, sizeLook, plate, style]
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
            color={styles.fill.backgroundColor}
            isOn={shownPressed}
            place={touchedPlace}
          />
        )}

        {isLiquid == false && isFillShown && (
          <Animated.View
            pointerEvents="none"
            style={[styles.fill, { opacity: fill }]}
          />
        )}
        <ToggleLabel>{children}</ToggleLabel>
      </Pressable>
    </Entrance>
  )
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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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
      borderWidth: 1,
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

  return styles
}

type Styles = ReturnType<typeof createStyles>

export function pickTogglePressed(
  pressed: boolean | null,
  fallbackPressed: boolean,
): boolean {
  if (pressed == null) {
    return fallbackPressed
  }

  return pressed
}

function pickTogglePlate(variant: ToggleVariant, styles: Styles): TogglePlate {
  switch (variant) {
    case 'default':
      return styles.defaultOff

    case 'outline':
      return styles.outlineOff
  }
}

function readPressedFill(isPressed: boolean): number {
  if (isPressed) {
    return 1
  }

  return 0
}

function pickToggleSize(size: ToggleSize, styles: Styles): ToggleSizeLook {
  switch (size) {
    case 'md':
      return styles.sizeDefault

    case 'sm':
      return styles.sizeSmall

    case 'lg':
      return styles.sizeLarge
  }
}

prepareStyles(createStyles)
