// How a notice bar works. How it looks is in notice-bar.tsx.
import {
  createContext,
  type ReactNode,
  useContext,
  useMemo,
  useState,
} from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import { MILLISECONDS_IN_SECOND } from '../../dates-and-times/time-units'
import { useDesign } from '../../design/design-provider'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import type { IconName } from '../../icons/icon/icon'
import { EndlessMove } from '../../motion/endless-move/endless-move'
import type { MoveStop } from '../../motion/endless-move/stops'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'

export type NoticeVariant =
  'default' | 'info' | 'success' | 'warning' | 'destructive'

export interface NoticeBarProps {
  message: string
  variant?: NoticeVariant
  icon?: IconName | null
  closeLabel?: string | null
  onClose?: (() => void) | null
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

type NoticeBoxSettings = Pick<
  NoticeBarProps,
  'closeLabel' | 'onClose' | 'style' | 'entrance'
>

interface NoticeBarBoxProps extends NoticeBoxSettings {
  shellStyle: StyleProp<ViewStyle>
  plateStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface NoticeMessageProps {
  message: string
  laneStyle: StyleProp<ViewStyle>
  trackStyle: StyleProp<ViewStyle>
  textStyle: StyleProp<TextStyle>
  // The second copy, which follows a message that travels.
  repeatStyle: StyleProp<ViewStyle>
}

interface NoticeCloseProps {
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface NoticeTravel {
  distance: number
  scrolls: boolean
}

interface NoticeClosing {
  closeLabel: string | null
  hideNotice: () => void
}

const NOTICE_PIXELS_EACH_SECOND = 48
const NOTICE_SHORTEST_SCROLL_MILLISECONDS = 8000
// The lane rests on the opening before the message travels.
const NOTICE_OPENING_HOLD_MILLISECONDS = 8000
const ANY_LINE_COUNT = 0

function ignorePress() {}

const SharedNoticeClosing = createContext<NoticeClosing>({
  closeLabel: null,
  hideNotice: ignorePress,
})

export function NoticeBarBox({
  closeLabel = null,
  onClose = null,
  style,
  entrance,
  shellStyle,
  plateStyle,
  children,
}: NoticeBarBoxProps) {
  const [isNoticeShown, setIsNoticeShown] = useState(true)

  function hideNotice() {
    setIsNoticeShown(false)

    if (onClose == null) {
      return
    }

    onClose()
  }

  if (isNoticeShown == false) {
    return null
  }

  return (
    <Entrance preset={entrance} style={[shellStyle, style]}>
      <View accessibilityRole="alert" style={plateStyle}>
        <SharedNoticeClosing value={{ closeLabel, hideNotice }}>
          {children}
        </SharedNoticeClosing>
      </View>
    </Entrance>
  )
}

// A message that is wider than its lane travels through it.
export function NoticeMessage({
  message,
  laneStyle,
  trackStyle,
  textStyle,
  repeatStyle,
}: NoticeMessageProps) {
  const design = useDesign()
  const isMotionReduced = useReducedMotion()
  const [laneWidth, setLaneWidth] = useState(0)
  const [messageWidth, setMessageWidth] = useState(0)
  const noticeTravel = pickNoticeTravel(
    messageWidth,
    laneWidth,
    design.dialogGap,
  )
  const travelDistance = noticeTravel.distance
  const isTraveling = noticeTravel.scrolls && isMotionReduced == false
  const messageRoom = pickMessageRoom(isMotionReduced)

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

  return (
    <View onLayout={handleLaneLayout} style={laneStyle}>
      <EndlessMove
        stops={noticeStops}
        style={[trackStyle, messageRoom.shrinkLook]}
      >
        <Text
          numberOfLines={messageRoom.lineCount}
          onLayout={handleMessageLayout}
          style={[textStyle, messageRoom.shrinkLook]}
        >
          {message}
        </Text>
        {isTraveling && (
          <View
            accessibilityElementsHidden={true}
            importantForAccessibility="no-hide-descendants"
            style={repeatStyle}
          >
            <Text numberOfLines={1} style={textStyle}>
              {message}
            </Text>
          </View>
        )}
      </EndlessMove>
    </View>
  )
}

// Only there when the notice has a label for its close button.
export function NoticeClose({ style, children }: NoticeCloseProps) {
  const { closeLabel, hideNotice } = useContext(SharedNoticeClosing)

  if (closeLabel == null) {
    return null
  }

  return (
    <Pressable
      accessibilityLabel={closeLabel}
      accessibilityRole="button"
      onPress={hideNotice}
      style={style}
    >
      {children}
    </Pressable>
  )
}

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

// A long message that may not travel wraps, so all of it can be read.
function pickMessageRoom(isMotionReduced: boolean) {
  if (isMotionReduced) {
    return { lineCount: ANY_LINE_COUNT, shrinkLook: styles.wrappingMessage }
  }

  return { lineCount: 1, shrinkLook: null }
}

function readNoticeScrollDuration(distance: number): number {
  const duration =
    (distance / NOTICE_PIXELS_EACH_SECOND) * MILLISECONDS_IN_SECOND

  if (duration < NOTICE_SHORTEST_SCROLL_MILLISECONDS) {
    return NOTICE_SHORTEST_SCROLL_MILLISECONDS
  }

  return duration
}

const styles = StyleSheet.create({
  wrappingMessage: {
    flexShrink: 1,
  },
})
