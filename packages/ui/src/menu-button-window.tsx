import {
  Children,
  type ReactNode,
  type RefObject,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  Dimensions,
  type LayoutChangeEvent,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type ViewInstance,
} from 'react-native'
import Svg, { G, Path } from 'react-native-svg'
import { useDesign } from './design-provider'
import {
  type AnchorFrame,
  isAnchorGone,
  type PanelSize,
} from './floating-panel-rules'
import { focusOn, holdFocusInMenu, letPageHaveFocus } from './menu-button-focus'
import {
  isTravelDone,
  type MenuPlace,
  moveTravel,
  placeMenu,
  readTouchSize,
  type Travel,
} from './menu-button-place'
import {
  addRowHeights,
  describePhoneDirection,
  MenuRows,
  type RowHeights,
} from './menu-button-rows'
import {
  drawThread,
  readPenWidth,
  type ThreadPicture,
} from './menu-button-thread'
import { useModalRoom } from './modal-room'
import { readStatusBarHeight } from './status-bar-height'
import { useWindowBackButton } from './use-back-button'
import { useMovingPose } from './use-moving-pose'
import { WindowTop } from './window-top'

interface MenuWindowProps {
  label: string
  children: ReactNode
  buttonRef: RefObject<ViewInstance | null>
  // The same button in this window, where the ends of the thread cross.
  crossRef: RefObject<ViewInstance | null>
  isOpen: boolean
  isWindowOpen: boolean
  // A chosen row waits until the menu is gone.
  isHurried: boolean
  iconSize: number
  gap: number
  topInset: number
  bottomInset: number
  onOpenChange: (isOpen: boolean) => void
  hasThread: boolean
  // The window draws the thread from now on, or no longer.
  onTakeThread: () => void
  onGiveThreadBack: () => void
  // Only an iPhone calls this.
  onGone: () => void
}

interface MenuVeilProps {
  place: MenuPlace
  lowered: number
}

interface MenuThreadProps {
  place: MenuPlace
  picture: ThreadPicture
}

// A bar can't draw outside itself, and the page under it has to rest while the
// menu is open. So the thread leaves for a window over the page, and comes back.
export function MenuWindow({
  label,
  children,
  buttonRef,
  crossRef,
  isOpen,
  isWindowOpen,
  isHurried,
  iconSize,
  gap,
  topInset,
  bottomInset,
  onOpenChange,
  hasThread,
  onTakeThread,
  onGiveThreadBack,
  onGone,
}: MenuWindowProps) {
  const barRoom = useModalRoom()
  const newestRowHeights = useRef<Record<number, number>>({})
  const [isShown, setIsShown] = useState(false)
  const [stage, setStage] = useState<PanelSize>({ width: 0, height: 0 })
  const [button, setButton] = useState<AnchorFrame | null>(null)
  const [rowHeights, setRowHeights] = useState<RowHeights>({})

  const rowCount = Children.toArray(children).length
  const areRowsMeasured = Object.keys(rowHeights).length >= rowCount
  const canStart =
    isShown && stage.height > 0 && button != null && areRowsMeasured
  // A row that comes later doesn't close the open menu.
  const isReady = canStart || hasThread
  let goal = 0

  let pace = 1

  if (isReady && isOpen) {
    goal = 1
  }

  if (isHurried) {
    pace = HURRIED_PACE
  }

  const { progress } = useMovingPose<Travel>({
    restingPose: { progress: goal, speed: 0 },
    movePose: function moveThread({ pose, seconds }) {
      return moveTravel({ pose, goal, seconds: seconds * pace })
    },
    isStill: function isThere(travel) {
      return isTravelDone(travel, goal)
    },
  })
  const isMoving = progress > 0 && progress < 1
  const isBackInButton = isOpen == false && progress == 0

  function close() {
    onOpenChange(false)
  }

  const goBack = useWindowBackButton(isOpen, close)

  function turnAround() {
    onOpenChange(isOpen == false)
  }

  function readButtonFrame(): AnchorFrame | null {
    const frame = buttonRef.current?.getBoundingClientRect()

    if (frame == null) {
      return null
    }

    const { left, top, width, height } = frame

    // This window starts above the clock, and the window of the page below it.
    if (barRoom.coversBars) {
      return { left, top: top + readStatusBarHeight(), width, height }
    }

    return { left, top, width, height }
  }

  function shareFocus() {
    if (isOpen) {
      holdFocusInMenu(crossRef.current)
      return
    }

    letPageHaveFocus(crossRef.current, buttonRef.current)
  }

  const followButton = useEffectEvent(function followButton() {
    shareFocus()

    const frame = readButtonFrame()

    if (frame == null) {
      return
    }

    // A wheel still scrolls the page of a browser. On a phone the page rests, and
    // while the phone turns, its button is outside the old screen for a moment.
    const canScrollAway = Platform.OS == 'web' && isOpen

    if (canScrollAway && isAnchorGone(frame, Dimensions.get('window'))) {
      close()
      return
    }

    if (button == null || isSameFrame(button, frame) == false) {
      setButton(frame)
    }
  })

  // The page can still scroll or turn under the open menu.
  useLayoutEffect(function followWhileOpen() {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the place is only known once the button is on the page
    followButton()

    let nextFrame = requestAnimationFrame(followNextFrame)

    function followNextFrame() {
      followButton()
      nextFrame = requestAnimationFrame(followNextFrame)
    }

    return function stopFollowing() {
      cancelAnimationFrame(nextFrame)
    }
  }, [])

  const handThreadOver = useEffectEvent(function handThreadOver() {
    if (isBackInButton) {
      onGiveThreadBack()
      return
    }

    if (isReady) {
      onTakeThread()
      focusOn(crossRef.current)
    }
  })

  // biome-ignore lint/correctness/useExhaustiveDependencies: only these two say who draws the thread
  useEffect(
    function decideWhoDraws() {
      handThreadOver()
    },
    [isBackInButton, isReady],
  )

  function rememberShown() {
    setIsShown(true)
  }

  function measureStage(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    setStage({ width, height })
  }

  function rememberRowHeight(order: number, height: number) {
    newestRowHeights.current[order] = height

    // Half open, a row can be too narrow for its words and get another height.
    // A new row takes it all the same, a known one waits until the menu stands.
    if (isMoving && rowHeights[order] != null) {
      return
    }

    setRowHeights(function keepRowHeight(knownHeights) {
      return { ...knownHeights, [order]: height }
    })
  }

  // A row that grew on the way has no other moment that tells its height.
  useEffect(
    function takeNewestRowHeights() {
      if (isMoving) {
        return
      }

      // eslint-disable-next-line react-hooks/set-state-in-effect -- the heights come from the drawn rows
      setRowHeights({ ...newestRowHeights.current })
    },
    [isMoving],
  )

  function showMenu(shownButton: AnchorFrame) {
    const place = placeMenu({
      button: shownButton,
      stage,
      iconSize,
      gap,
      rowsHeight: addRowHeights(rowHeights, rowCount),
      topInset: Math.max(topInset, barRoom.top),
      bottomInset: Math.max(bottomInset, barRoom.bottom),
    })
    const picture = drawThread(progress, place.room)
    const touchSize = readTouchSize(iconSize)
    const buttonPlace = {
      left: place.middle.x - touchSize / 2,
      top: place.middle.y - touchSize / 2,
      width: touchSize,
      height: touchSize,
    }

    return (
      <>
        <MenuVeil lowered={picture.lowered} place={place} />

        {isReady && <MenuThread picture={picture} place={place} />}

        <Pressable
          accessibilityLabel={label}
          accessibilityRole="button"
          aria-expanded={isOpen}
          onPress={turnAround}
          ref={crossRef}
          style={[looks.button, buttonPlace]}
        />

        <MenuRows
          isMoving={isMoving}
          isOpen={isOpen}
          onMeasureRow={rememberRowHeight}
          picture={picture}
          place={place}
          rowHeights={rowHeights}
        >
          {children}
        </MenuRows>
      </>
    )
  }

  return (
    <Modal
      accessibilityLabel={label}
      animationType="none"
      navigationBarTranslucent={barRoom.coversBars}
      onDismiss={onGone}
      onRequestClose={goBack}
      onShow={rememberShown}
      statusBarTranslucent={barRoom.coversBars}
      supportedOrientations={ALL_ORIENTATIONS}
      transparent
      visible={isWindowOpen}
    >
      <View
        accessibilityViewIsModal
        // Places are measured from the left edge in both directions.
        dir="ltr"
        onAccessibilityEscape={close}
        onLayout={measureStage}
        style={[looks.stage, describePhoneDirection('ltr')]}
      >
        <Pressable
          accessible={false}
          aria-hidden
          focusable={false}
          onPress={close}
          style={looks.beside}
          tabIndex={-1}
        />

        <WindowTop coversBars={barRoom.coversBars}>
          {button != null && stage.height > 0 && showMenu(button)}
        </WindowTop>
      </View>
    </Modal>
  )
}

// The page fades under the menu, but not the bar that the button stands in.
function MenuVeil({ place, lowered }: MenuVeilProps) {
  const { background } = useDesign()
  const { middle, room, upwards, fillsWindow } = place
  const distance = room.menuTop - ROOM_ABOVE_MENU
  let edges: { top: number; bottom?: number; height?: number } = {
    top: middle.y + distance,
    bottom: 0,
  }
  let strength = 1

  if (upwards == -1) {
    edges = { top: 0, height: Math.max(middle.y - distance, 0) }
  }

  // Beside a narrow menu the page stays in sight.
  if (fillsWindow == false) {
    strength = VEIL_BESIDE_MENU
  }

  return (
    <View
      pointerEvents="none"
      style={[
        looks.veil,
        edges,
        { backgroundColor: background, opacity: lowered * strength },
      ]}
    />
  )
}

function MenuThread({ place, picture }: MenuThreadProps) {
  const design = useDesign()
  const { middle, sideways, upwards, room } = place

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg height="100%" width="100%">
        <G
          transform={`translate(${middle.x} ${middle.y}) scale(${sideways} ${upwards})`}
        >
          <Path
            d={picture.inside}
            fill={design.background}
            opacity={picture.solid}
          />
          <Path
            d={picture.thread}
            fill="none"
            stroke={design.foreground}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={readPenWidth(room.scale)}
          />
        </G>
      </Svg>
    </View>
  )
}

function isSameFrame(one: AnchorFrame, other: AnchorFrame): boolean {
  return (
    one.left == other.left &&
    one.top == other.top &&
    one.width == other.width &&
    one.height == other.height
  )
}

const ALL_ORIENTATIONS: ('portrait' | 'landscape')[] = ['portrait', 'landscape']
const HURRIED_PACE = 2
const ROOM_ABOVE_MENU = 4
const VEIL_BESIDE_MENU = 0.72

const looks = StyleSheet.create({
  stage: {
    flex: 1,
  },
  beside: {
    ...StyleSheet.absoluteFill,
    // The whole window closes the menu, so no hand points at a button.
    cursor: 'auto',
  },
  veil: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  button: {
    position: 'absolute',
    borderRadius: 12,
  },
})
