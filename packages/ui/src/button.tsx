import { useContext } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  type ViewStyle,
} from 'react-native'

import { readJoinedLook, sharedButtonJoint } from './button-joint'
import { Entrance, type EntrancePreset } from './entrance'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

export type ButtonVariant =
  'primary' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'

export type ButtonSize =
  | 'medium'
  | 'extraSmall'
  | 'small'
  | 'large'
  | 'icon'
  | 'iconExtraSmall'
  | 'iconSmall'
  | 'iconLarge'

interface ButtonProps {
  label: string
  onPress?: () => void
  variant?: ButtonVariant
  size?: ButtonSize
  isDisabled?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface ButtonFaceProps {
  pressed: boolean
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'medium',
  isDisabled = false,
  style,
  entrance = 'rise',
}: ButtonProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const chosenSize = pickButtonSize(size, looks)
  const chosenLook = pickButtonLook(variant, looks)
  const joint = useContext(sharedButtonJoint)

  function joinWithGroup(plateLooks: ViewStyle[]) {
    if (joint == null) {
      return plateLooks
    }

    const joinedLook = readJoinedLook(joint, theme)
    // The group's outline takes one pixel above and one below. The focus ring is
    // drawn inward so a neighbour cannot hide it, and set here rather than in
    // `looks` so that a page-wide focus style on the web cannot push it out.
    const joinedSize = { height: chosenSize.height - 2, outlineOffset: -3 }

    return [...plateLooks, joinedLook, joinedSize]
  }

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

  function pickPressedLook({ pressed }: ButtonFaceProps) {
    const isPressBlocked = isDisabled

    if (isPressBlocked) {
      return joinWithGroup([
        looks.plate,
        chosenSize,
        chosenLook.plate,
        looks.disabled,
      ])
    }

    const isPressed = pressed

    if (isPressed) {
      return joinWithGroup([
        looks.plate,
        chosenSize,
        chosenLook.plate,
        chosenLook.pressed,
        looks.pressed,
      ])
    }

    return joinWithGroup([looks.plate, chosenSize, chosenLook.plate])
  }

  function pickLabelLook({ pressed }: ButtonFaceProps) {
    const isLinkPressed = pressed

    if (isLinkPressed == false) {
      return [looks.label, chosenLook.label]
    }

    const isLink = variant == 'link'

    if (isLink == false) {
      return [looks.label, chosenLook.label]
    }

    return [looks.label, chosenLook.label, looks.linkLabelPressed]
  }

  function renderButtonFace({ pressed }: ButtonFaceProps) {
    const labelLook = pickLabelLook({ pressed })

    return (
      <Text numberOfLines={1} style={labelLook}>
        {label}
      </Text>
    )
  }

  return (
    <Entrance preset={entrance} style={style}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: isDisabled }}
        disabled={isDisabled}
        hitSlop={readTouchMargin(chosenSize.height)}
        onPress={handlePress}
        style={pickPressedLook}
      >
        {renderButtonFace}
      </Pressable>
    </Entrance>
  )
}

export function readButtonHeight(theme: Theme, size: ButtonSize = 'medium') {
  switch (size) {
    case 'extraSmall':
    case 'iconExtraSmall':
      return theme.controlHeightExtraSmall

    case 'small':
    case 'iconSmall':
      return theme.controlHeightSmall

    case 'medium':
    case 'icon':
      return theme.controlHeight

    case 'large':
    case 'iconLarge':
      return theme.controlHeightLarge
  }
}

const ICON_PADDING = 0
const COMFORTABLE_TOUCH_HEIGHT = 44

function readTouchMargin(buttonHeight: number) {
  if (buttonHeight >= COMFORTABLE_TOUCH_HEIGHT) {
    return 0
  }

  return (COMFORTABLE_TOUCH_HEIGHT - buttonHeight) / 2
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    plate: {
      borderRadius: theme.radiusMedium,
      borderCurve: 'continuous',
      alignItems: 'center',
      justifyContent: 'center',
    },
    sizeExtraSmall: {
      height: theme.controlHeightExtraSmall,
      paddingHorizontal: theme.buttonPaddingExtraSmall,
    },
    sizeSmall: {
      height: theme.controlHeightSmall,
      paddingHorizontal: theme.buttonPaddingSmall,
    },
    sizeMedium: {
      height: theme.controlHeight,
      paddingHorizontal: theme.buttonPaddingHorizontal,
    },
    sizeLarge: {
      height: theme.controlHeightLarge,
      paddingHorizontal: theme.buttonPaddingLarge,
    },
    sizeIconExtraSmall: {
      width: theme.controlHeightExtraSmall,
      height: theme.controlHeightExtraSmall,
      paddingHorizontal: ICON_PADDING,
    },
    sizeIconSmall: {
      width: theme.controlHeightSmall,
      height: theme.controlHeightSmall,
      paddingHorizontal: ICON_PADDING,
    },
    sizeIcon: {
      width: theme.controlHeight,
      height: theme.controlHeight,
      paddingHorizontal: ICON_PADDING,
    },
    sizeIconLarge: {
      width: theme.controlHeightLarge,
      height: theme.controlHeightLarge,
      paddingHorizontal: ICON_PADDING,
    },
    primaryPlate: {
      backgroundColor: theme.primary,
    },
    primaryPressed: {
      backgroundColor: theme.primaryPressed,
    },
    destructivePlate: {
      backgroundColor: theme.destructive,
    },
    destructivePressed: {
      backgroundColor: theme.destructivePressed,
    },
    outlinePlate: {
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
    },
    outlinePressed: {
      backgroundColor: theme.accent,
    },
    secondaryPlate: {
      backgroundColor: theme.secondary,
    },
    secondaryPressed: {
      backgroundColor: theme.secondaryPressed,
    },
    ghostPlate: {
      backgroundColor: theme.transparent,
    },
    ghostPressed: {
      backgroundColor: theme.accent,
    },
    linkPlate: {
      backgroundColor: theme.transparent,
    },
    linkPressed: {
      backgroundColor: theme.transparent,
    },
    pressed: {
      transform: [{ scale: 0.98 }],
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
    destructiveLabel: {
      color: theme.destructiveForeground,
    },
    outlineLabel: {
      color: theme.foreground,
    },
    secondaryLabel: {
      color: theme.secondaryForeground,
    },
    ghostLabel: {
      color: theme.foreground,
    },
    linkLabel: {
      color: theme.primaryInk,
    },
    linkLabelPressed: {
      textDecorationLine: 'underline',
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickButtonSize(size: ButtonSize, looks: Looks) {
  switch (size) {
    case 'extraSmall':
      return looks.sizeExtraSmall

    case 'small':
      return looks.sizeSmall

    case 'medium':
      return looks.sizeMedium

    case 'large':
      return looks.sizeLarge

    case 'icon':
      return looks.sizeIcon

    case 'iconExtraSmall':
      return looks.sizeIconExtraSmall

    case 'iconSmall':
      return looks.sizeIconSmall

    case 'iconLarge':
      return looks.sizeIconLarge
  }
}

function pickButtonLook(variant: ButtonVariant, looks: Looks) {
  switch (variant) {
    case 'destructive':
      return {
        plate: looks.destructivePlate,
        pressed: looks.destructivePressed,
        label: looks.destructiveLabel,
      }

    case 'outline':
      return {
        plate: looks.outlinePlate,
        pressed: looks.outlinePressed,
        label: looks.outlineLabel,
      }

    case 'secondary':
      return {
        plate: looks.secondaryPlate,
        pressed: looks.secondaryPressed,
        label: looks.secondaryLabel,
      }

    case 'ghost':
      return {
        plate: looks.ghostPlate,
        pressed: looks.ghostPressed,
        label: looks.ghostLabel,
      }

    case 'link':
      return {
        plate: looks.linkPlate,
        pressed: looks.linkPressed,
        label: looks.linkLabel,
      }

    case 'primary':
      return {
        plate: looks.primaryPlate,
        pressed: looks.primaryPressed,
        label: looks.primaryLabel,
      }
  }
}

prepareLooks(describeLooks)
