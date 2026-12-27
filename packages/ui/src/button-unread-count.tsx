import {
  type ComponentRef,
  useContext,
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
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import { sharedDirection } from './shared-direction'
import { UnreadCount } from './unread-count'
import { hasRoomBeside, readCountOverhang } from './unread-count-room'

interface ButtonUnreadCountProps {
  count: number | null
  hasDot: boolean
  // Ghost and link have no plate, so the mark stands closer to the icon.
  hasBarePlate: boolean
}

export function ButtonUnreadCount({
  count,
  hasDot,
  hasBarePlate,
}: ButtonUnreadCountProps) {
  const looks = useLooks(describeLooks)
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
