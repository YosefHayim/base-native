import { useMemo, useState } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { Icon, type IconName } from '../icons/icon'
import { CloseIcon } from '../icons/single/close-glyph'
import { EndlessMove } from '../motion/endless-move'
import type { MoveStop } from '../motion/endless-move-stops'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'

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
const NOTICE_PIXELS_EACH_SECOND = 48
const NOTICE_SHORTEST_SCROLL_MILLISECONDS = 8000
// The lane rests on the opening before the message travels.
const NOTICE_OPENING_HOLD_MILLISECONDS = 8000
const MILLISECONDS_EACH_SECOND = 1000
const ANY_LINE_COUNT = 0

export function NoticeBar({
  message,
  variant = 'default',
  icon = null,
  closeLabel = null,
  onClose = null,
  style,
  entrance,
}: NoticeBarProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const isMotionReduced = useReducedMotion()
  const [isNoticeShown, setIsNoticeShown] = useState(true)
  const [laneWidth, setLaneWidth] = useState(0)
  const [messageWidth, setMessageWidth] = useState(0)
  const chosenLook = pickNoticeLook(variant, styles)
  const inkColor = readNoticeInkColor(variant, design)
  const noticeTravel = pickNoticeTravel(
    messageWidth,
    laneWidth,
    design.dialogGap,
  )
  const travelDistance = noticeTravel.distance
  const isTraveling = noticeTravel.scrolls && isMotionReduced == false
  const messageRoom = pickMessageRoom(isMotionReduced, styles)

  function handleLaneLayout(layoutEvent: LayoutChangeEvent) {
    const nextWidth = Math.round(layoutEvent.nativeEvent.layout.width)

    if (nextWidth == laneWidth) {
      return
    }

    setLaneWidth(nextWidth)
  }

  function handleMessageLayout(layoutEvent: LayoutChangeEvent) {
    const nextWidth = Math.round(layoutEvent.nativeEvent.layout.width)

    if (nextWidth == messageWidth) {
      return
    }

    setMessageWidth(nextWidth)
  }

  function hideNotice() {
    setIsNoticeShown(false)

    if (onClose == null) {
      return
    }

    onClose()
  }

  const noticeStops = useMemo(
    function planTravel(): MoveStop[] {
      if (isTraveling == false) {
        return [{ translateX: 0 }]
      }

      return [
        { translateX: 0 },
        { translateX: 0, milliseconds: NOTICE_OPENING_HOLD_MILLISECONDS },
        {
          translateX: -travelDistance,
          milliseconds: readNoticeScrollDuration(travelDistance),
        },
      ]
    },
    [isTraveling, travelDistance],
  )

  if (isNoticeShown == false) {
    return null
  }

  return (
    <Entrance preset={entrance} style={[styles.shell, style]}>
      <View accessibilityRole="alert" style={[styles.plate, chosenLook.plate]}>
        <NoticeMark icon={icon} inkColor={inkColor} />
        <View onLayout={handleLaneLayout} style={styles.lane}>
          <EndlessMove
            stops={noticeStops}
            style={[styles.track, messageRoom.shrinkLook]}
          >
            <Text
              numberOfLines={messageRoom.lineCount}
              onLayout={handleMessageLayout}
              style={[styles.message, messageRoom.shrinkLook, chosenLook.ink]}
            >
              {message}
            </Text>
            <NoticeRepeat
              inkLook={chosenLook.ink}
              message={message}
              scrolls={isTraveling}
            />
          </EndlessMove>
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
  const styles = useStyles(createStyles)

  if (icon == null) {
    return null
  }

  return (
    <View style={styles.noticeMark}>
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
  if (closeLabel == null) {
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
  const styles = useStyles(createStyles)

  function handleCloseNotice() {
    onCloseNotice()
  }

  return (
    <Pressable
      accessibilityLabel={closeLabel}
      accessibilityRole="button"
      onPress={handleCloseNotice}
      style={styles.closePress}
    >
      <CloseIcon color={inkColor} width={16} />
    </Pressable>
  )
}

function NoticeRepeat({ inkLook, message, scrolls }: NoticeRepeatProps) {
  const styles = useStyles(createStyles)

  if (scrolls == false) {
    return null
  }

  return (
    <View
      accessibilityElementsHidden={true}
      importantForAccessibility="no-hide-descendants"
      style={styles.repeatMessage}
    >
      <Text numberOfLines={1} style={[styles.message, inkLook]}>
        {message}
      </Text>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    shell: {
      alignSelf: 'stretch',
      width: '100%',
    },
    plate: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: design.actionGap,
      width: '100%',
      minHeight: design.controlHeight,
      paddingHorizontal: design.buttonPaddingHorizontal,
      paddingVertical: design.buttonPaddingExtraSmall,
      borderWidth: 1,
      borderRadius: design.radiusNotice,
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
      fontSize: design.labelSize,
    },
    wrappingMessage: {
      flexShrink: 1,
    },
    repeatMessage: {
      flexShrink: 0,
      marginStart: design.dialogGap,
    },
    closePress: {
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: design.controlHeightSmall,
      minWidth: design.controlHeightSmall,
      // The 32px target overhangs so the 16px mark sits on the plate padding.
      marginEnd: -design.actionGap,
    },
    neutralPlate: {
      backgroundColor: design.card,
      borderColor: design.border,
    },
    neutralInk: {
      color: design.foreground,
    },
    guidePlate: {
      backgroundColor: design.secondary,
      borderColor: design.border,
    },
    guideInk: {
      color: design.foreground,
    },
    successPlate: {
      backgroundColor: design.card,
      borderColor: design.border,
    },
    successInk: {
      color: design.primaryInk,
    },
    warningPlate: {
      backgroundColor: design.card,
      borderColor: design.border,
    },
    warningInk: {
      color: design.foreground,
    },
    dangerPlate: {
      backgroundColor: design.card,
      borderColor: design.border,
    },
    dangerInk: {
      color: design.destructiveInk,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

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

  if (messageWidth > laneWidth) {
    return {
      distance: messageWidth + repeatGap,
      scrolls: true,
    }
  }

  return { distance: 0, scrolls: false }
}

function pickNoticeLook(tone: NoticeVariant, styles: Styles): NoticeLook {
  switch (tone) {
    case 'default':
      return {
        ink: styles.neutralInk,
        plate: styles.neutralPlate,
      }

    case 'info':
      // Guide colors are the info tone.
      return {
        ink: styles.guideInk,
        plate: styles.guidePlate,
      }

    case 'success':
      return {
        ink: styles.successInk,
        plate: styles.successPlate,
      }

    case 'warning':
      return {
        ink: styles.warningInk,
        plate: styles.warningPlate,
      }

    case 'destructive':
      return {
        ink: styles.dangerInk,
        plate: styles.dangerPlate,
      }
  }
}

function readNoticeInkColor(tone: NoticeVariant, design: Design): string {
  switch (tone) {
    case 'default':
      return design.foreground

    case 'info':
      return design.foreground

    case 'success':
      return design.primaryInk

    case 'warning':
      return design.foreground

    case 'destructive':
      return design.destructiveInk
  }
}

// A long message that may not travel wraps, so all of it can be read.
function pickMessageRoom(isMotionReduced: boolean, styles: Styles) {
  if (isMotionReduced) {
    return { lineCount: ANY_LINE_COUNT, shrinkLook: styles.wrappingMessage }
  }

  return { lineCount: 1, shrinkLook: null }
}

function readNoticeScrollDuration(distance: number): number {
  const duration =
    (distance / NOTICE_PIXELS_EACH_SECOND) * MILLISECONDS_EACH_SECOND

  if (duration < NOTICE_SHORTEST_SCROLL_MILLISECONDS) {
    return NOTICE_SHORTEST_SCROLL_MILLISECONDS
  }

  return duration
}

prepareStyles(createStyles)
