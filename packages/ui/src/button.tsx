import { type ReactNode, useContext } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import { Announcement } from './announcement'
import { readJoinedLook, sharedButtonJoint } from './button-joint'
import {
  type ButtonStatus,
  ButtonStatusFace,
  readStatusWords,
  useShownStatus,
} from './button-status'
import { ButtonUnreadCount } from './button-unread-count'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import type { SharedWords } from './language'
import { Text } from './text'
import {
  type DescribeUnread,
  englishUnreadCountWords,
  readUnreadLabel,
} from './unread-count-words'
import { useWords } from './use-words'

export type { ButtonStatus } from './button-status'

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
  interface WordsOfControls {
    button: ButtonWords
  }
}

interface ButtonWords extends Pick<SharedWords, 'loading'> {
  finished: string
  failed: string
}

const englishWords = {
  // Only heard, with a screen reader.
  finished: 'Done',
  failed: 'Failed',
}

export type ButtonVariant =
  'primary' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'

export type ButtonSize =
  'md' | 'xs' | 'sm' | 'lg' | 'icon' | 'icon-xs' | 'icon-sm' | 'icon-lg'

interface ButtonProps {
  label: string
  // Before the label. An icon size shows only the icon, and the label is said.
  icon?: ReactNode
  onPress?: () => void
  variant?: ButtonVariant
  size?: ButtonSize
  disabled?: boolean
  status?: ButtonStatus
  onStatusChange?: (nextStatus: ButtonStatus) => void
  loadingLabel?: string
  doneLabel?: string
  failedLabel?: string
  count?: number | null
  hasDot?: boolean
  describeUnread?: DescribeUnread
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
  size = 'md',
  disabled: isDisabled = false,
  icon,
  status,
  onStatusChange,
  loadingLabel,
  doneLabel,
  failedLabel,
  count,
  hasDot,
  describeUnread,
  style,
  entrance,
}: ButtonProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const chosenSize = pickButtonSize(size, looks)
  const chosenLook = pickButtonLook(variant, looks)
  const joint = useContext(sharedButtonJoint)
  const shownStatus = useShownStatus(status ?? 'idle', onStatusChange)
  const words = useWords('button', englishWords, {
    loading: loadingLabel,
    finished: doneLabel,
    failed: failedLabel,
  })
  const unreadWords = useWords('unreadCount', englishUnreadCountWords, {
    unread: describeUnread,
  })
  const statusWords = {
    loadingLabel: words.loading,
    doneLabel: words.finished,
    failedLabel: words.failed,
  }

  // A failed button can be pressed again at once. A working or finished one
  // stays quiet, but keeps the keyboard's focus.
  const isBusy = shownStatus == 'loading'
  const isPressBlocked = isDisabled || isBusy || shownStatus == 'done'
  const isIconOnly = icon != null && ICON_SIZES.includes(size)
  const hasBarePlate = variant == 'ghost' || variant == 'link' || joint != null

  // Null and false mean that nothing is unread now, and a mark may still shrink
  // away. A button without these props draws nothing extra.
  const canHaveUnread = count !== undefined || hasDot !== undefined

  function joinWithGroup(plateLooks: ViewStyle[]) {
    if (joint == null) {
      return plateLooks
    }

    const joinedLook = readJoinedLook(joint, design)
    // The group's outline takes one pixel above and one below. The focus ring is
    // drawn inward so a neighbour cannot hide it, and set here rather than in
    // `looks` so that a page-wide focus style on the web cannot push it out.
    const joinedSize = { height: chosenSize.height - 2, outlineOffset: -3 }

    return [...plateLooks, joinedLook, joinedSize]
  }

  function readSpokenLabel() {
    const unreadLabel = readUnreadLabel({
      label,
      count: count ?? null,
      hasDot: hasDot == true,
      describeUnread: unreadWords.unread,
    })

    if (unreadLabel == null && isIconOnly) {
      return label
    }

    return unreadLabel
  }

  function handlePress() {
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
    if (isDisabled) {
      return joinWithGroup([
        looks.plate,
        chosenSize,
        chosenLook.plate,
        looks.disabled,
      ])
    }

    if (pressed && isPressBlocked == false) {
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

  function showLabelAndIcon({ pressed }: ButtonFaceProps) {
    if (isIconOnly) {
      return icon
    }

    const labelLook = pickLabelLook({ pressed })
    const words = (
      <Text numberOfLines={1} style={labelLook}>
        {label}
      </Text>
    )

    if (icon == null) {
      return words
    }

    return (
      <View style={looks.iconAndLabel}>
        {icon}
        {words}
      </View>
    )
  }

  function renderButtonFace({ pressed }: ButtonFaceProps) {
    const labelAndIcon = showLabelAndIcon({ pressed })

    if (status == null && canHaveUnread == false) {
      return labelAndIcon
    }

    return (
      <>
        {status == null && labelAndIcon}

        {status != null && (
          <ButtonStatusFace
            color={chosenLook.label.color}
            markSide={readMarkSide(chosenSize.height)}
            status={shownStatus}
          >
            {labelAndIcon}
          </ButtonStatusFace>
        )}

        {canHaveUnread && (
          <ButtonUnreadCount
            count={count ?? null}
            hasBarePlate={hasBarePlate}
            hasDot={hasDot == true}
          />
        )}
      </>
    )
  }

  return (
    <Entrance preset={entrance} style={style}>
      <Pressable
        accessibilityLabel={readSpokenLabel()}
        accessibilityRole="button"
        accessibilityState={{ disabled: isDisabled, busy: isBusy || undefined }}
        disabled={isDisabled}
        hitSlop={readTouchMargin(chosenSize.height)}
        onPress={handlePress}
        style={pickPressedLook}
      >
        {renderButtonFace}
      </Pressable>

      {status != null && (
        <Announcement words={readStatusWords(shownStatus, statusWords)} />
      )}
    </Entrance>
  )
}

export function readButtonHeight(design: Design, size: ButtonSize = 'md') {
  switch (size) {
    case 'xs':
    case 'icon-xs':
      return design.controlHeightExtraSmall

    case 'sm':
    case 'icon-sm':
      return design.controlHeightSmall

    case 'md':
    case 'icon':
      return design.controlHeight

    case 'lg':
    case 'icon-lg':
      return design.controlHeightLarge
  }
}

function readMarkSide(buttonHeight: number) {
  return Math.round(buttonHeight / 2)
}

const ICON_SIZES: readonly ButtonSize[] = [
  'icon',
  'icon-xs',
  'icon-sm',
  'icon-lg',
]
const ICON_PADDING = 0
const COMFORTABLE_TOUCH_HEIGHT = 44

function readTouchMargin(buttonHeight: number) {
  if (buttonHeight >= COMFORTABLE_TOUCH_HEIGHT) {
    return 0
  }

  return (COMFORTABLE_TOUCH_HEIGHT - buttonHeight) / 2
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    plate: {
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      alignItems: 'center',
      justifyContent: 'center',
    },
    sizeExtraSmall: {
      height: design.controlHeightExtraSmall,
      paddingHorizontal: design.buttonPaddingExtraSmall,
    },
    sizeSmall: {
      height: design.controlHeightSmall,
      paddingHorizontal: design.buttonPaddingSmall,
    },
    sizeMedium: {
      height: design.controlHeight,
      paddingHorizontal: design.buttonPaddingHorizontal,
    },
    sizeLarge: {
      height: design.controlHeightLarge,
      paddingHorizontal: design.buttonPaddingLarge,
    },
    sizeIconExtraSmall: {
      width: design.controlHeightExtraSmall,
      height: design.controlHeightExtraSmall,
      paddingHorizontal: ICON_PADDING,
    },
    sizeIconSmall: {
      width: design.controlHeightSmall,
      height: design.controlHeightSmall,
      paddingHorizontal: ICON_PADDING,
    },
    sizeIcon: {
      width: design.controlHeight,
      height: design.controlHeight,
      paddingHorizontal: ICON_PADDING,
    },
    sizeIconLarge: {
      width: design.controlHeightLarge,
      height: design.controlHeightLarge,
      paddingHorizontal: ICON_PADDING,
    },
    primaryPlate: {
      backgroundColor: design.primary,
    },
    primaryPressed: {
      backgroundColor: design.primaryPressed,
    },
    destructivePlate: {
      backgroundColor: design.destructive,
    },
    destructivePressed: {
      backgroundColor: design.destructivePressed,
    },
    outlinePlate: {
      backgroundColor: design.background,
      borderWidth: 1,
      borderColor: design.border,
    },
    outlinePressed: {
      backgroundColor: design.accent,
    },
    secondaryPlate: {
      backgroundColor: design.secondary,
    },
    secondaryPressed: {
      backgroundColor: design.secondaryPressed,
    },
    ghostPlate: {
      backgroundColor: design.transparent,
    },
    ghostPressed: {
      backgroundColor: design.accent,
    },
    linkPlate: {
      backgroundColor: design.transparent,
    },
    linkPressed: {
      backgroundColor: design.transparent,
    },
    pressed: {
      transform: [{ scale: 0.98 }],
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    label: {
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    iconAndLabel: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    primaryLabel: {
      color: design.primaryForeground,
    },
    destructiveLabel: {
      color: design.destructiveForeground,
    },
    outlineLabel: {
      color: design.foreground,
    },
    secondaryLabel: {
      color: design.secondaryForeground,
    },
    ghostLabel: {
      color: design.foreground,
    },
    linkLabel: {
      color: design.primaryInk,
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
    case 'xs':
      return looks.sizeExtraSmall

    case 'sm':
      return looks.sizeSmall

    case 'md':
      return looks.sizeMedium

    case 'lg':
      return looks.sizeLarge

    case 'icon':
      return looks.sizeIcon

    case 'icon-xs':
      return looks.sizeIconExtraSmall

    case 'icon-sm':
      return looks.sizeIconSmall

    case 'icon-lg':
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
