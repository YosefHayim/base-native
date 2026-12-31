import { type ReactNode, useState } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { TOUCH_SIDE } from '../design/design/design'
import { type Design, useDesign } from '../design/touchmade'
import { useWords } from '../hooks/use-words'
import { Icon, type IconName } from '../icons/icon/icon'
import { Entrance, type EntrancePreset } from '../motion/entrance/entrance'
import {
  englishUtilityButtonWords,
  nameUtilityAction,
  type UtilityAction,
} from './utility-button-words'

export type { UtilityAction } from './utility-button-words'

export type UtilityVariant = 'secondary' | 'ghost'
export type UtilitySize = 'xs' | 'sm' | 'md' | 'lg'
export type UtilityCloseVariant = 'light' | 'dark'

export interface UtilityColors {
  plate: string
  border: string
  ink: string
}

interface SharedButtonProps {
  label?: string
  size?: UtilitySize
  disabled?: boolean
  onPress?: () => void
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface UtilityButtonProps extends SharedButtonProps {
  action: UtilityAction
  variant?: UtilityVariant
}

interface UtilityCloseButtonProps extends SharedButtonProps {
  variant?: UtilityCloseVariant
}

interface ToolProps extends SharedButtonProps {
  action: UtilityAction
  restingColors: UtilityColors
  touchedColors: UtilityColors
  isRound: boolean
}

interface ActionMarkProps {
  action: UtilityAction
  color: string
  side: number
}

// A tool is written in pencil, and turns to ink under the hand.
export function UtilityButton({
  variant = 'secondary',
  ...toolProps
}: UtilityButtonProps) {
  const design = useDesign()

  return (
    <Tool
      {...toolProps}
      isRound={false}
      restingColors={pickUtilityButtonColors(variant, design)}
      touchedColors={pickTouchedUtilityColors(design)}
    />
  )
}

// For a picture or a video. A thin line keeps it visible on any of them.
export function UtilityCloseButton({
  variant = 'light',
  ...toolProps
}: UtilityCloseButtonProps) {
  return (
    <Tool
      {...toolProps}
      action="dismiss"
      isRound={true}
      restingColors={pickUtilityCloseColors(variant)}
      touchedColors={pickTouchedCloseColors(variant)}
    />
  )
}

function Tool({
  action,
  label,
  size = 'md',
  disabled = false,
  onPress,
  style,
  entrance,
  restingColors,
  touchedColors,
  isRound,
}: ToolProps) {
  const design = useDesign()
  const words = useWords('utilityButton', englishUtilityButtonWords)
  const [isHovered, setIsHovered] = useState(false)
  const side = readUtilitySide(size, design)
  let radius = design.radiusMedium

  if (isRound) {
    radius = side / 2
  }

  function handleHoverIn() {
    setIsHovered(true)
  }

  function handleHoverOut() {
    setIsHovered(false)
  }

  function pickColors(isPressed: boolean): UtilityColors {
    if (disabled == false && (isPressed || isHovered)) {
      return touchedColors
    }

    return restingColors
  }

  function pickPlateLook({ pressed }: PressableStateCallbackType) {
    const { plate, border } = pickColors(pressed)

    return [
      styles.plate,
      {
        width: side,
        height: side,
        borderRadius: radius,
        borderColor: border,
        backgroundColor: plate,
      },
      pressed && styles.pressed,
      disabled && { opacity: design.disabledOpacity },
    ]
  }

  function showMark({ pressed }: PressableStateCallbackType): ReactNode {
    return (
      <ActionMark
        action={action}
        color={pickColors(pressed).ink}
        side={readMarkSide(size)}
      />
    )
  }

  return (
    <Entrance preset={entrance} style={style}>
      <Pressable
        accessibilityLabel={label ?? nameUtilityAction(action, words)}
        accessibilityRole="button"
        aria-disabled={disabled}
        disabled={disabled}
        hitSlop={readTouchMargin(side)}
        onHoverIn={handleHoverIn}
        onHoverOut={handleHoverOut}
        onPress={onPress}
        style={pickPlateLook}
      >
        {showMark}
      </Pressable>
    </Entrance>
  )
}

function ActionMark({ action, color, side }: ActionMarkProps) {
  // The line is as thin on a small button as on a large one.
  const strokeWidth = (LINE_WIDTH * DRAWING_SIDE) / side

  if (action == 'expand') {
    return (
      <Svg
        fill="none"
        height={side}
        viewBox={`0 0 ${DRAWING_SIDE} ${DRAWING_SIDE}`}
        width={side}
      >
        <Path
          d={EXPAND_ARROWS}
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={strokeWidth}
        />
      </Svg>
    )
  }

  return (
    <Icon
      color={color}
      height={side}
      name={pickIconName(action)}
      strokeWidth={strokeWidth}
      width={side}
    />
  )
}

function pickIconName(action: Exclude<UtilityAction, 'expand'>): IconName {
  switch (action) {
    case 'copy':
      return 'copy'

    case 'edit':
      return 'edit'

    case 'more':
      return 'ellipsis'

    case 'settings':
      return 'settings'

    case 'dismiss':
      return 'close'
  }
}

export function pickUtilityButtonColors(
  variant: UtilityVariant,
  design: Design,
): UtilityColors {
  switch (variant) {
    case 'secondary':
      return {
        plate: design.secondary,
        border: design.secondary,
        ink: design.mutedForeground,
      }

    case 'ghost':
      return {
        plate: design.transparent,
        border: design.transparent,
        ink: design.mutedForeground,
      }
  }
}

// The line comes with the ink, because a gray plate alone is easy to miss.
export function pickTouchedUtilityColors(design: Design): UtilityColors {
  return {
    plate: design.background,
    border: design.foreground,
    ink: design.foreground,
  }
}

export function pickUtilityCloseColors(
  variant: UtilityCloseVariant,
): UtilityColors {
  switch (variant) {
    case 'light':
      return { plate: PAPER, border: MIDDLE_GRAY, ink: INK }

    case 'dark':
      return { plate: INK, border: MIDDLE_GRAY, ink: PAPER }
  }
}

function pickTouchedCloseColors(variant: UtilityCloseVariant): UtilityColors {
  switch (variant) {
    case 'light':
      return { plate: PAPER, border: INK, ink: INK }

    case 'dark':
      return { plate: INK, border: PAPER, ink: PAPER }
  }
}

export function readUtilitySide(size: UtilitySize, design: Design): number {
  switch (size) {
    case 'xs':
      return design.controlHeightExtraSmall

    case 'sm':
      return design.controlHeightSmall

    case 'md':
      return design.controlHeight

    case 'lg':
      return design.controlHeightLarge
  }
}

function readMarkSide(size: UtilitySize): number {
  switch (size) {
    case 'xs':
      return 14

    case 'sm':
      return 16

    case 'md':
      return 18

    case 'lg':
      return 20
  }
}

function readTouchMargin(side: number): number {
  const missingSide = TOUCH_SIDE - side

  return Math.max(missingSide / 2, 0)
}

const DRAWING_SIDE = 24
const LINE_WIDTH = 1.5

// Two arrows that leave for the corners.
const EXPAND_ARROWS =
  'M14 4.5h5.5V10M19.5 4.5l-6.25 6.25M10 19.5H4.5V14M4.5 19.5l6.25-6.25'

// These lie on pictures, so they do not follow the design. The gray line can be
// seen on white and on black.
const PAPER = '#ffffff'
const INK = '#18181b'
const MIDDLE_GRAY = '#808086'

const styles = StyleSheet.create({
  plate: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  pressed: {
    transform: [{ scale: 0.96 }],
  },
})
