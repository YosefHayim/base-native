// Follows the open source component of Untitled UI under the MIT License.
// Copyright (c) 2025 Untitled UI. Keep this note and the full license with it:
// https://github.com/touchmade/touchmade/blob/main/packages/ui/licenses/untitled-ui.txt
import type { ReactNode } from 'react'
import {
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import type { Design } from '../design/design'
import { useDesign } from '../design/design-provider'
import { Entrance, type EntrancePreset } from '../motion/entrance'

export type UtilityAction =
  'copy' | 'edit' | 'expand' | 'more' | 'settings' | 'dismiss'

export type UtilityVariant = 'secondary' | 'ghost'
export type UtilitySize = 'xs' | 'sm' | 'md' | 'lg'
export type UtilityCloseVariant = 'light' | 'dark'

export interface UtilityColors {
  plate: string
  border: string
  ink: string
}

interface UtilityButtonProps {
  action: UtilityAction
  label: string
  variant?: UtilityVariant
  size?: UtilitySize
  disabled?: boolean
  onPress?: () => void
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface UtilityCloseButtonProps {
  label: string
  variant?: UtilityCloseVariant
  size?: UtilitySize
  disabled?: boolean
  onPress?: () => void
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface UtilityPressableProps {
  label: string
  style: StyleProp<ViewStyle>
  look: StyleProp<ViewStyle>
  isDisabled: boolean
  entrance: EntrancePreset | undefined
  children: ReactNode
  onPress?: () => void
}

interface UtilityFaceProps {
  pressed: boolean
}

interface UtilityIconProps {
  action: UtilityAction
  color: string
  size: number
}

interface MarkFrameProps {
  children: ReactNode
  size: number
}

interface StrokeProps {
  fill: string
  stroke: string
  strokeLinecap: 'round'
  strokeLinejoin: 'round'
  strokeWidth: number
}

export function UtilityButton({
  action,
  label,
  variant = 'secondary',
  size = 'md',
  disabled: isDisabled = false,
  onPress,
  style,
  entrance,
}: UtilityButtonProps) {
  const design = useDesign()
  const side = readUtilitySide(size, design)
  const colors = pickUtilityButtonColors(variant, design)
  const plateLook = {
    backgroundColor: colors.plate,
    borderColor: colors.border,
    borderRadius: design.radiusMedium,
    height: side,
    opacity: readPlateOpacity(isDisabled, design),
    width: side,
  }

  return (
    <UtilityPressable
      entrance={entrance}
      isDisabled={isDisabled}
      label={label}
      look={[looks.plate, plateLook]}
      style={style}
      {...(onPress ? { onPress } : {})}
    >
      <UtilityIcon
        action={action}
        color={colors.ink}
        size={readMarkSide(size)}
      />
    </UtilityPressable>
  )
}

export function UtilityCloseButton({
  label,
  variant = 'light',
  size = 'md',
  disabled: isDisabled = false,
  onPress,
  style,
  entrance,
}: UtilityCloseButtonProps) {
  const design = useDesign()
  const side = readUtilitySide(size, design)
  const colors = pickUtilityCloseColors(variant)
  const plateLook = {
    backgroundColor: colors.plate,
    borderColor: colors.border,
    borderRadius: side / 2,
    height: side,
    opacity: readPlateOpacity(isDisabled, design),
    width: side,
  }

  return (
    <UtilityPressable
      entrance={entrance}
      isDisabled={isDisabled}
      label={label}
      look={[looks.plate, plateLook]}
      style={style}
      {...(onPress ? { onPress } : {})}
    >
      <UtilityIcon
        action="dismiss"
        color={colors.ink}
        size={readMarkSide(size)}
      />
    </UtilityPressable>
  )
}

function UtilityPressable({
  label,
  look,
  style,
  isDisabled,
  entrance,
  children,
  onPress,
}: UtilityPressableProps) {
  function handlePress() {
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

  function pickPressedLook({ pressed }: UtilityFaceProps) {
    if (pressed) {
      return [look, looks.pressed]
    }

    return look
  }

  return (
    <Entrance preset={entrance} style={style}>
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        accessibilityState={{ disabled: isDisabled }}
        disabled={isDisabled}
        onPress={handlePress}
        style={pickPressedLook}
      >
        {children}
      </Pressable>
    </Entrance>
  )
}

function UtilityIcon({ action, color, size }: UtilityIconProps) {
  return <MarkFrame size={size}>{renderMark(action, color)}</MarkFrame>
}

function MarkFrame({ children, size }: MarkFrameProps) {
  const isWeb = Platform.OS == 'web'

  if (isWeb) {
    return (
      <Svg fill={FILL_NONE} height={size} viewBox={VIEW_BOX} width={size}>
        {children}
      </Svg>
    )
  }

  return (
    <Svg
      accessible={false}
      fill={FILL_NONE}
      height={size}
      viewBox={VIEW_BOX}
      width={size}
    >
      {children}
    </Svg>
  )
}

const looks = StyleSheet.create({
  plate: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.96 }],
  },
})

export function pickUtilityButtonColors(
  variant: UtilityVariant,
  design: Design,
): UtilityColors {
  switch (variant) {
    case 'secondary':
      return {
        plate: design.background,
        border: design.border,
        ink: design.foreground,
      }

    case 'ghost':
      return {
        plate: design.transparent,
        border: design.transparent,
        ink: design.foreground,
      }
  }
}

export function pickUtilityCloseColors(
  tone: UtilityCloseVariant,
): UtilityColors {
  switch (tone) {
    case 'light':
      return {
        plate: LIGHT_CLOSE_PLATE,
        border: LIGHT_CLOSE_PLATE,
        ink: LIGHT_CLOSE_INK,
      }

    case 'dark':
      return {
        plate: DARK_CLOSE_PLATE,
        border: DARK_CLOSE_PLATE,
        ink: DARK_CLOSE_INK,
      }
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
      return MARK_EXTRA_SMALL

    case 'sm':
      return MARK_SMALL

    case 'md':
      return MARK_MEDIUM

    case 'lg':
      return MARK_LARGE
  }
}

function readPlateOpacity(isDisabled: boolean, design: Design): number {
  if (isDisabled) {
    return design.disabledOpacity
  }

  return FULL_OPACITY
}

function renderMark(action: UtilityAction, color: string): ReactNode {
  switch (action) {
    case 'copy':
      return (
        <>
          <Path d={copyBackPath} {...strokeProps(color)} />
          <Path d={copyFrontPath} {...strokeProps(color)} />
        </>
      )

    case 'edit':
      return (
        <>
          <Path d={editBodyPath} {...strokeProps(color)} />
          <Path d={editSeamPath} {...strokeProps(color)} />
        </>
      )

    case 'expand':
      return <Path d={expandPath} {...strokeProps(color)} />

    case 'more':
      return (
        <>
          <Circle cx={5} cy={12} fill={color} r={DOT_RADIUS} />
          <Circle cx={12} cy={12} fill={color} r={DOT_RADIUS} />
          <Circle cx={19} cy={12} fill={color} r={DOT_RADIUS} />
        </>
      )

    case 'settings':
      return (
        <>
          <Path d={settingsPath} {...strokeProps(color)} />
          <Circle cx={9} cy={7} {...strokeProps(color)} r={KNOB_RADIUS} />
          <Circle cx={15} cy={17} {...strokeProps(color)} r={KNOB_RADIUS} />
        </>
      )

    case 'dismiss':
      return <Path d={dismissPath} {...strokeProps(color)} />
  }
}

function strokeProps(color: string): StrokeProps {
  return {
    fill: FILL_NONE,
    stroke: color,
    strokeLinecap: ROUND_CAP,
    strokeLinejoin: ROUND_CAP,
    strokeWidth: STROKE_WIDTH,
  }
}

const FILL_NONE = 'none'
const FULL_OPACITY = 1
const DOT_RADIUS = 1
const KNOB_RADIUS = 2.5
const MARK_EXTRA_SMALL = 14
const MARK_SMALL = 16
const MARK_MEDIUM = 20
const MARK_LARGE = 24
const ROUND_CAP = 'round'
const STROKE_WIDTH = 2
const VIEW_BOX = '0 0 24 24'
const LIGHT_CLOSE_PLATE = '#ffffff'
const LIGHT_CLOSE_INK = '#171717'
const DARK_CLOSE_PLATE = '#18181b'
const DARK_CLOSE_INK = '#ffffff'
const copyBackPath = 'M9 8V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2'
const copyFrontPath =
  'M5 10h8a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z'
const editBodyPath = 'M4 20h4L20 8l-4-4L4 16v4Z'
const editSeamPath = 'm14 6 4 4'
const expandPath = 'M9 4H4v5M15 4h5v5M20 15v5h-5M4 15v5h5'
const settingsPath = 'M4 7h16M4 17h16'
const dismissPath = 'M18 6 6 18M6 6l12 12'
