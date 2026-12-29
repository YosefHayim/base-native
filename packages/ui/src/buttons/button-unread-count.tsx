import {
  type ComponentRef,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  I18nManager,
  Platform,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { sharedDirection } from '../design/shared-direction'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { ButtonCountDrop, type CountDropWay } from './button-count-drop'
import { UnreadCount } from './unread-count'
import { hasRoomBeside, readCountOverhang } from './unread-count-room'

interface ButtonUnreadCountProps {
  count: number | null
  hasDot: boolean
  // Ghost and link have no plate, so the mark stands closer to the icon.
  hasBarePlate: boolean
  // The color of a number that leaves the button. Null when it stays in place.
  dropColor: string | null
}

interface CountDrop {
  // A new drop for every change, also when it runs the same way.
  number: number
  way: CountDropWay
}

export function ButtonUnreadCount({
  count: countNow,
  hasDot,
  hasBarePlate,
  dropColor,
}: ButtonUnreadCountProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const timeScale = useTimeScale()
  const [followedCount, setFollowedCount] = useState(countNow)
  const [arrivedCount, setArrivedCount] = useState(countNow)
  const [drop, setDrop] = useState<CountDrop | null>(null)
  let count = arrivedCount

  if (dropColor == null) {
    count = countNow
  }

  if (followedCount != countNow) {
    const way = pickDropWay(followedCount ?? 0, countNow ?? 0)

    setFollowedCount(countNow)
    setDrop(nextDrop(drop, way))

    // Nothing brings a lower number, so it is there at once.
    if (way == null || way == 'in') {
      setArrivedCount(countNow)
    }
  }

  // The number is there when its drop is.
  useEffect(
    function arriveWithTheDrop() {
      if (drop == null) {
        return
      }

      const arrival = setTimeout(function arrive() {
        setArrivedCount(countNow)
      }, readArrivalMilliseconds(drop.way) * timeScale)
      const end = setTimeout(function removeDrop() {
        setDrop(null)
      }, DROP_MILLISECONDS * timeScale)

      return function stopWaiting() {
        clearTimeout(arrival)
        clearTimeout(end)
      }
    },
    [countNow, drop, timeScale],
  )

  const { width: screenWidth } = useWindowDimensions()
  const isRightToLeft = useIsRightToLeft()
  const button = useRef<ComponentRef<typeof View>>(null)
  const [hasRoom, setHasRoom] = useState(true)
  const overhang = readCountOverhang(count ?? 0)

  useLayoutEffect(
    function lookForRoom() {
      const place = button.current?.getBoundingClientRect()

      if (place == null) {
        return
      }

      setHasRoom(
        hasRoomBeside({
          left: place.left,
          right: place.right,
          overhang,
          screenWidth,
          isRightToLeft,
        }),
      )
    },
    [isRightToLeft, overhang, screenWidth],
  )

  return (
    <>
      <View ref={button} style={looks.buttonSize} />

      {drop != null && dropColor != null && hasRoom && (
        <View
          aria-hidden={true}
          pointerEvents="none"
          style={[looks.dropPlace, hasBarePlate && looks.bareDropPlace]}
        >
          <ButtonCountDrop
            color={dropColor}
            countRadius={design.switchHeight / 2}
            key={drop.number}
            way={drop.way}
          />
        </View>
      )}

      <UnreadCount
        count={count}
        dotStyle={[looks.dotPlace, hasBarePlate && looks.bareDotPlace]}
        hasDot={hasDot}
        style={[
          looks.countPlace,
          hasBarePlate && looks.bareCountPlace,
          hasRoom == false && looks.insidePlace,
        ]}
      />
    </>
  )
}

function pickDropWay(before: number, now: number): CountDropWay | null {
  if (before <= 0 && now > 0) {
    return 'out'
  }

  if (before > 0 && now <= 0) {
    return 'in'
  }

  if (now > before) {
    return 'feed'
  }

  return null
}

function nextDrop(
  lastDrop: CountDrop | null,
  way: CountDropWay | null,
): CountDrop | null {
  if (way == null) {
    return null
  }

  return { number: (lastDrop?.number ?? 0) + 1, way }
}

function readArrivalMilliseconds(way: CountDropWay): number {
  if (way == 'out') {
    return 90
  }

  return 150
}

const DROP_MILLISECONDS = 420

// A phone follows its own language, the web follows the DirectionProvider.
function useIsRightToLeft(): boolean {
  const direction = useContext(sharedDirection)

  if (Platform.OS == 'web') {
    return direction == 'rtl'
  }

  return I18nManager.getConstants().isRTL
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    buttonSize: {
      ...StyleSheet.absoluteFill,
      pointerEvents: 'none',
    },
    // Held at its start, so a longer number grows away from the icon.
    countPlace: {
      position: 'absolute',
      top: -7,
      start: '100%',
      marginStart: -13,
      zIndex: 1,
    },
    bareCountPlace: {
      top: -1,
      marginStart: -17,
    },
    // The middle of a count with one digit.
    dropPlace: {
      position: 'absolute',
      top: -7 + design.switchHeight / 2,
      start: '100%',
      marginStart: -13 + design.switchHeight / 2,
    },
    bareDropPlace: {
      top: -1 + design.switchHeight / 2,
      marginStart: -17 + design.switchHeight / 2,
    },
    // At the edge of the screen it is held at its end and grows over the button.
    insidePlace: {
      top: -7,
      start: 'auto',
      end: 0,
      marginStart: 0,
    },
    dotPlace: {
      top: -design.actionGap / 3,
      start: '100%',
      end: 'auto',
      marginStart: (-design.actionGap * 2) / 3,
    },
    bareDotPlace: {
      top: 5,
      marginStart: -13,
    },
  })

  return looks
}

prepareLooks(describeLooks)
