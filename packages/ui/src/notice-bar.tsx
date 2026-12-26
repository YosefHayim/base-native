import { useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { Icon, type IconName } from './icon'
import { CloseMark } from './marks'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { useReducedMotion } from './use-reduced-motion'

export type NoticeVariant =
  'default' | 'info' | 'success' | 'warning' | 'destructive'

interface NoticeBarProps {
  message: string
  variant?: NoticeVariant
  icon?: IconName | null
  closeLabel?: string | null
  onClose?: (() => void) | null
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface NoticeMarkProps {
  icon: IconName | null
  inkColor: string
}

interface NoticeLook {
  ink: StyleProp<TextStyle>
  plate: StyleProp<ViewStyle>
}

interface NoticeTravel {
  distance: number
  scrolls: boolean
}

interface NoticeCloseProps {
  closeLabel: string
  inkColor: string
  onCloseNotice: () => void
}

interface NoticeCloseSlotProps {
  closeLabel: string | null
  inkColor: string
  onCloseNotice: () => void
}

interface NoticeRepeatProps {
  inkLook: StyleProp<TextStyle>
  message: string
  scrolls: boolean
}

const NOTICE_MARK_SIZE = 16
const NOTICE_BORDER_WIDTH = 1
const NOTICE_PIXELS_EACH_SECOND = 48
const NOTICE_SHORTEST_SCROLL_MILLISECONDS = 8000
// The lane rests on the opening before the message travels.
const NOTICE_OPENING_HOLD_MILLISECONDS = 8000
const MILLISECONDS_EACH_SECOND = 1000
const MESSAGE_LINE_COUNT = 1
const ANY_LINE_COUNT = 0

export function NoticeBar({
  message,
  variant = 'default',
  icon = null,
  closeLabel = null,
  onClose = null,
  style,
  entrance = 'rise',
}: NoticeBarProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const isMotionReduced = useReducedMotion()
  const [isNoticeShown, setIsNoticeShown] = useState(true)
  const [laneWidth, setLaneWidth] = useState(0)
  const [messageWidth, setMessageWidth] = useState(0)
  const [shift] = useState(createNoticeShift)
  const chosenLook = pickNoticeLook(variant, looks)
  const inkColor = readNoticeInkColor(variant, theme)
  const noticeTravel = pickNoticeTravel(
    messageWidth,
    laneWidth,
    theme.dialogGap,
  )
  const travelDistance = noticeTravel.distance
  const isTraveling = noticeTravel.scrolls && isMotionReduced == false
  const messageRoom = pickMessageRoom(isMotionReduced, looks)

  function handleLaneLayout(layoutEvent: LayoutChangeEvent) {
    const nextWidth = Math.round(layoutEvent.nativeEvent.layout.width)
    const isSameWidth = nextWidth == laneWidth

    if (isSameWidth) {
      return
    }

    setLaneWidth(nextWidth)
  }

  function handleMessageLayout(layoutEvent: LayoutChangeEvent) {
    const nextWidth = Math.round(layoutEvent.nativeEvent.layout.width)
    const isSameWidth = nextWidth == messageWidth

    if (isSameWidth) {
      return
    }

    setMessageWidth(nextWidth)
  }

  function hideNotice() {
    setIsNoticeShown(false)

    const isCloseMissing = onClose == null

    if (isCloseMissing) {
      return
    }

    onClose()
  }

  useEffect(
    function playNoticeScroll() {
      const isHidden = isNoticeShown == false

      if (isHidden) {
        shift.setValue(0)
        return
      }

      const isStill = isTraveling == false

      if (isStill) {
        shift.setValue(0)
        return
      }

      shift.setValue(0)

      const isWeb = Platform.OS == 'web'
      const travel = Animated.timing(shift, {
        toValue: -travelDistance,
        duration: readNoticeScrollDuration(travelDistance),
        easing: Easing.linear,
        useNativeDriver: isWeb == false,
      })
      const openingThenTravel = Animated.sequence([
        Animated.delay(NOTICE_OPENING_HOLD_MILLISECONDS),
        travel,
      ])
      const noticeLoop = Animated.loop(openingThenTravel)

      noticeLoop.start()

      function stopNoticeScroll() {
        noticeLoop.stop()
      }

      return stopNoticeScroll
    },
    [isNoticeShown, isTraveling, shift, travelDistance],
  )

  const isNoticeHidden = isNoticeShown == false

  if (isNoticeHidden) {
    return null
  }

  const shiftLook = {
    transform: [{ translateX: shift }],
  }

  return (
    <Entrance preset={entrance} style={[looks.shell, style]}>
      <View accessibilityRole="alert" style={[looks.plate, chosenLook.plate]}>
        <NoticeMark icon={icon} inkColor={inkColor} />
        <View onLayout={handleLaneLayout} style={looks.lane}>
          <Animated.View
            style={[looks.track, messageRoom.shrinkLook, shiftLook]}
          >
            <Text
              numberOfLines={messageRoom.lineCount}
              onLayout={handleMessageLayout}
              style={[looks.message, messageRoom.shrinkLook, chosenLook.ink]}
            >
              {message}
            </Text>
            <NoticeRepeat
              inkLook={chosenLook.ink}
              message={message}
              scrolls={isTraveling}
            />
          </Animated.View>
        </View>
        <NoticeCloseSlot
          closeLabel={closeLabel}
          inkColor={inkColor}
          onCloseNotice={hideNotice}
        />
      </View>
    </Entrance>
  )
}

function NoticeMark({ icon, inkColor }: NoticeMarkProps) {
  const looks = useLooks(describeLooks)
  const isMissing = icon == null

  if (isMissing) {
    return null
  }

  return (
    <View style={looks.noticeMark}>
      <Icon
        color={inkColor}
        height={NOTICE_MARK_SIZE}
        name={icon}
        width={NOTICE_MARK_SIZE}
      />
    </View>
  )
}

function NoticeCloseSlot({
  closeLabel,
  inkColor,
  onCloseNotice,
}: NoticeCloseSlotProps) {
  const isMissingLabel = closeLabel == null

  if (isMissingLabel) {
    return null
  }

  return (
    <NoticeClose
      closeLabel={closeLabel}
      inkColor={inkColor}
      onCloseNotice={onCloseNotice}
    />
  )
}

function NoticeClose({
  closeLabel,
  inkColor,
  onCloseNotice,
}: NoticeCloseProps) {
  const looks = useLooks(describeLooks)

  function handleCloseNotice() {
    onCloseNotice()
  }

  return (
    <Pressable
      accessibilityLabel={closeLabel}
      accessibilityRole="button"
      onPress={handleCloseNotice}
      style={looks.closePress}
    >
      <CloseMark color={inkColor} />
    </Pressable>
  )
}

function NoticeRepeat({ inkLook, message, scrolls }: NoticeRepeatProps) {
  const looks = useLooks(describeLooks)
  const isStill = scrolls == false

  if (isStill) {
    return null
  }

  return (
    <View
      accessibilityElementsHidden={true}
      importantForAccessibility="no-hide-descendants"
      style={looks.repeatMessage}
    >
      <Text numberOfLines={MESSAGE_LINE_COUNT} style={[looks.message, inkLook]}>
        {message}
      </Text>
    </View>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    shell: {
      alignSelf: 'stretch',
      width: '100%',
    },
    plate: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: theme.actionGap,
      width: '100%',
      minHeight: theme.controlHeight,
      paddingHorizontal: theme.buttonPaddingHorizontal,
      paddingVertical: theme.buttonPaddingExtraSmall,
      borderWidth: NOTICE_BORDER_WIDTH,
      borderRadius: theme.radiusNotice,
    },
    noticeMark: {
      alignItems: 'center',
      flexShrink: 0,
      height: NOTICE_MARK_SIZE,
      justifyContent: 'center',
      width: NOTICE_MARK_SIZE,
    },
    lane: {
      alignItems: 'center',
      flexDirection: 'row',
      flexGrow: 1,
      flexShrink: 1,
      justifyContent: 'flex-start',
      minWidth: 0,
      overflow: 'hidden',
    },
    track: {
      alignItems: 'center',
      alignSelf: 'flex-start',
      flexDirection: 'row',
      flexShrink: 0,
    },
    message: {
      flexShrink: 0,
      fontSize: theme.labelSize,
    },
    wrappingMessage: {
      flexShrink: 1,
    },
    repeatMessage: {
      flexShrink: 0,
      marginStart: theme.dialogGap,
    },
    closePress: {
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: theme.controlHeightSmall,
      minWidth: theme.controlHeightSmall,
      // The 32px target overhangs so the 16px mark sits on the plate padding.
      marginEnd: -theme.actionGap,
    },
    neutralPlate: {
      backgroundColor: theme.card,
      borderColor: theme.border,
    },
    neutralInk: {
      color: theme.foreground,
    },
    guidePlate: {
      backgroundColor: theme.secondary,
      borderColor: theme.border,
    },
    guideInk: {
      color: theme.foreground,
    },
    successPlate: {
      backgroundColor: theme.card,
      borderColor: theme.border,
    },
    successInk: {
      color: theme.primaryInk,
    },
    warningPlate: {
      backgroundColor: theme.card,
      borderColor: theme.border,
    },
    warningInk: {
      color: theme.foreground,
    },
    dangerPlate: {
      backgroundColor: theme.card,
      borderColor: theme.border,
    },
    dangerInk: {
      color: theme.destructive,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

export function pickNoticeTravel(
  messageWidth: number,
  laneWidth: number,
  repeatGap: number,
): NoticeTravel {
  const isLaneUnmeasured = laneWidth <= 0

  if (isLaneUnmeasured) {
    return { distance: 0, scrolls: false }
  }

  const isMessageUnmeasured = messageWidth <= 0

  if (isMessageUnmeasured) {
    return { distance: 0, scrolls: false }
  }

  const isWiderThanTheLane = messageWidth > laneWidth

  if (isWiderThanTheLane) {
    return {
      distance: messageWidth + repeatGap,
      scrolls: true,
    }
  }

  return { distance: 0, scrolls: false }
}

function pickNoticeLook(tone: NoticeVariant, looks: Looks): NoticeLook {
  switch (tone) {
    case 'default':
      return {
        ink: looks.neutralInk,
        plate: looks.neutralPlate,
      }

    case 'info':
      // Guide colors are the info tone.
      return {
        ink: looks.guideInk,
        plate: looks.guidePlate,
      }

    case 'success':
      return {
        ink: looks.successInk,
        plate: looks.successPlate,
      }

    case 'warning':
      return {
        ink: looks.warningInk,
        plate: looks.warningPlate,
      }

    case 'destructive':
      return {
        ink: looks.dangerInk,
        plate: looks.dangerPlate,
      }
  }
}

function readNoticeInkColor(tone: NoticeVariant, theme: Theme): string {
  switch (tone) {
    case 'default':
      return theme.foreground

    case 'info':
      return theme.foreground

    case 'success':
      return theme.primaryInk

    case 'warning':
      return theme.foreground

    case 'destructive':
      return theme.destructive
  }
}

// A long message that may not travel wraps, so all of it can be read.
function pickMessageRoom(isMotionReduced: boolean, looks: Looks) {
  if (isMotionReduced) {
    return { lineCount: ANY_LINE_COUNT, shrinkLook: looks.wrappingMessage }
  }

  return { lineCount: MESSAGE_LINE_COUNT, shrinkLook: null }
}

function readNoticeScrollDuration(distance: number): number {
  const duration =
    (distance / NOTICE_PIXELS_EACH_SECOND) * MILLISECONDS_EACH_SECOND
  const isShorterThanShortest = duration < NOTICE_SHORTEST_SCROLL_MILLISECONDS

  if (isShorterThanShortest) {
    return NOTICE_SHORTEST_SCROLL_MILLISECONDS
  }

  return duration
}

function createNoticeShift() {
  return new Animated.Value(0)
}

prepareLooks(describeLooks)
