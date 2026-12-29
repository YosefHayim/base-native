import {
  createContext,
  type ReactNode,
  type RefObject,
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  type GestureResponderEvent,
  I18nManager,
  Keyboard,
  type KeyboardEvent,
  type LayoutChangeEvent,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  type StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { readPoints } from '../device/read-points'
import { useBackButton, useWindowBackButton } from '../hooks/use-back-button'
import { useMovingPose } from '../hooks/use-moving-pose'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import {
  useMarkerStrength,
  useSelectionMotion,
} from '../hooks/use-selection-motion'
import {
  createRestingGrowth,
  type GrowingPose,
  isGrowthStill,
  moveGrowth,
  readPanelPicture,
  type ShapeFrame,
} from '../motion/growing-shape'
import { useIsRightToLeft } from '../motion/moving-marker'
import {
  clearShrinkingPicture,
  shrinkPicture,
} from '../motion/shrinking-picture'
import {
  describeButton,
  followPanelKeys,
  followPressOutside,
  nameRole,
  raiseLayer,
  readWindowPoint,
  silenceWindow,
  type WindowPoint,
} from './floating-panel-page'
import {
  type AnchorFrame,
  isAnchorGone,
  PANEL_GAP,
  type PanelAlign,
  type PanelSide,
  pickPanelSide,
  placePanel,
  readPanelWidths,
  WINDOW_MARGIN,
} from './floating-panel-rules'
import type { PanelKeys, SidewaysStep } from './panel-keys'
import { describePanelLooks } from './panel-looks'
import { usePanelWindow } from './use-panel-window'
import { WindowBackdrop } from './window-backdrop'
import { useWindowTop, WindowTop } from './window-top'

type PanelRole = 'menu' | 'listbox' | 'tooltip'

interface FloatingPanelProps {
  children: ReactNode
  isOpen: boolean
  // After a choice only the app closes the panel. This is for every other way.
  onClose: () => void
  // What the panel belongs to. Without it the panel stands in the middle.
  anchorRef?: RefObject<ViewInstance | null>
  // The button, where the panel belongs to something else.
  openerRef?: RefObject<ViewInstance | null>
  // Opens at a finger or a mouse instead.
  pressPoint?: WindowPoint | null
  side?: PanelSide
  align?: PanelAlign
  gap?: number
  alignShift?: number
  isAsWideAsAnchor?: boolean
  leastWidth?: number
  mostWidth?: number
  // A list can get shorter and scroll. A calendar can't.
  canShrink?: boolean
  // For rows that don't bring a list of their own to scroll in.
  scrolls?: boolean
  // Lays this row over the button. Told in pixels from the panel's top.
  readCoveredTop?: ((panelTop: number) => number | null) | undefined
  role?: PanelRole
  // The mouse and the finger reach what is under a hint.
  ignoresTouches?: boolean
  label?: string | undefined
  // The nativeID of what names the panel, where there is no label.
  labelledBy?: string | undefined
  keys?: PanelKeys
  // The field that keeps the focus while its list is open.
  fieldRef?: RefObject<ViewInstance | null>
  onSideways?: (step: SidewaysStep) => void
  // A row of the list has the mark of the keys now, or none has it any more.
  onRowMark?: (isRowMarked: boolean) => void
  // A press beside the panel closes it, unless this takes care of the press.
  onPressOutside?: (point: WindowPoint) => void
  // Leaves the page under it alive, for a hint or a list under a field. Pass
  // CAN_LEAVE_PAGE_ALIVE where the panel works in a window of its own too.
  isPageAlive?: boolean
  // The mouse or the focus came into the panel, or left it.
  onEnter?: () => void
  onLeave?: () => void
  style?: StyleProp<ViewStyle>
}

interface OpenPanelProps extends FloatingPanelProps {
  // On a phone the panel stays in its window for a moment and shrinks there.
  isClosing: boolean
}

interface Standing {
  anchor: AnchorFrame
  // Where the panel's layer starts in the window.
  origin: WindowPoint
}

// Android cuts what stands on the page at the edges of the card around it.
export const CAN_LEAVE_PAGE_ALIVE = Platform.OS != 'android'

// Everything that opens over the page opens in this panel: it picks its side,
// stays in the window, follows its button and grows out of it.
export function FloatingPanel(panel: FloatingPanelProps) {
  const { isShown, isClosing, shrinkWhenClosed } = usePanelWindow(panel.isOpen)

  function closeAndShrink() {
    shrinkWhenClosed()
    panel.onClose()
  }

  if (isShown == false) {
    return null
  }

  return <OpenPanel {...panel} isClosing={isClosing} onClose={closeAndShrink} />
}

function OpenPanel({
  children,
  onClose,
  anchorRef,
  openerRef,
  pressPoint = null,
  side: wantedSide = 'bottom',
  align = 'start',
  gap = PANEL_GAP,
  alignShift = 0,
  isAsWideAsAnchor = false,
  leastWidth = 0,
  mostWidth = Number.POSITIVE_INFINITY,
  canShrink = false,
  scrolls = false,
  readCoveredTop,
  role,
  ignoresTouches = false,
  label,
  labelledBy,
  keys,
  fieldRef,
  onSideways,
  onRowMark,
  onPressOutside,
  isPageAlive = false,
  onEnter,
  onLeave,
  isClosing,
  style,
}: OpenPanelProps) {
  const looks = useLooks(describeLooks)
  const { surface } = useLooks(describePanelLooks)
  const isRightToLeft = useIsRightToLeft()
  const isMotionReduced = useReducedMotion()
  const isLiquid = useSelectionMotion() == 'liquid'
  const strength = useMarkerStrength()
  const appWindow = useWindowDimensions()
  const keyboardTop = useKeyboardTop()
  const windowWidth = appWindow.width
  const windowHeight = Math.min(appWindow.height, keyboardTop)
  const windowSize = { width: windowWidth, height: windowHeight }
  let layerWidth = windowWidth
  let windowTop = useWindowTop()

  // Over a page that stays alive the layer is only a point. It stands in the
  // same window as its button, so both are measured from the same top.
  if (isPageAlive) {
    layerWidth = 0
    windowTop = 0
  }

  const isListOnPage = isPageAlive && ignoresTouches == false

  useBackButton(isListOnPage && isClosing == false, onClose)

  const goBack = useWindowBackButton(isPageAlive == false, onClose)

  const cardId = useId()
  const layerNode = useRef<ViewInstance>(null)
  const roomNode = useRef<ViewInstance>(null)
  const cardNode = useRef<ViewInstance>(null)
  const tallestHeight = useRef(0)
  const [standing, setStanding] = useState<Standing | null>(null)
  const [box, setBox] = useState<ShapeFrame | null>(null)
  const [side, setSide] = useState(wantedSide)
  const [coveredTop, setCoveredTop] = useState<number | null>(null)
  const [markedRow, setMarkedRow] = useState<string | null>(null)

  const place = placeCard()
  const goal = pickGrowthGoal(place != null, isClosing)
  const pose = useMovingPose<GrowingPose>({
    restingPose: createRestingGrowth(goal),
    movePose: function growPanel(frame) {
      return moveGrowth({ ...frame, goal, strength })
    },
    isStill: function isGrown(shownPose) {
      return isGrowthStill(shownPose, goal)
    },
  })
  const isGrown = isLiquid == false || isGrowthStill(pose, 1)
  const fade = useClassicFade(isLiquid == false, style)

  function placeCard() {
    if (standing == null || box == null) {
      return null
    }

    return placePanel({
      anchor: standing.anchor,
      panelSize: box,
      windowSize,
      side,
      gap,
      align,
      alignShift,
      isRightToLeft,
      canShrink,
      coveredTop,
    })
  }

  function findAnchorNode() {
    return anchorRef?.current ?? openerRef?.current
  }

  function readStanding(): Standing {
    const layer = layerNode.current?.getBoundingClientRect()
    const origin = { left: layer?.left ?? 0, top: layer?.top ?? 0 }

    if (pressPoint != null) {
      const { left } = pressPoint
      const top = pressPoint.top - windowTop

      return { anchor: { left, top, width: 0, height: 0 }, origin }
    }

    const frame = findAnchorNode()?.getBoundingClientRect()

    if (frame == null) {
      const middle = { left: windowWidth / 2, top: windowHeight / 2 }

      return { anchor: { ...middle, width: 0, height: 0 }, origin }
    }

    const { left, width, height } = frame
    const top = frame.top - windowTop

    return { anchor: { left, top, width, height }, origin }
  }

  const followAnchor = useEffectEvent(function followAnchor() {
    if (isClosing) {
      return
    }

    const nextStanding = readStanding()

    // Measured in the whole window: a field in the panel opens the keyboard, and
    // a button that the keyboard covers isn't scrolled away.
    if (isPageAlive == false && isAnchorGone(nextStanding.anchor, appWindow)) {
      onClose()
      return
    }

    const hasMoved =
      standing != null && isSameStanding(standing, nextStanding) == false

    // Without a box it is measured again.
    if (standing == null || hasMoved || box == null) {
      setStanding(nextStanding)
    }
  })

  const raiseOverPage = useEffectEvent(function raiseOverPage() {
    if (isPageAlive) {
      raiseLayer(layerNode.current)
    }
  })

  // Measured before the first picture, so nothing flashes in a wrong place.
  useLayoutEffect(function followWhileOpen() {
    raiseOverPage()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the place is only known once the panel is on the page
    followAnchor()

    let nextFrame = requestAnimationFrame(followNextFrame)

    function followNextFrame() {
      followAnchor()
      nextFrame = requestAnimationFrame(followNextFrame)
    }

    return function stopFollowing() {
      cancelAnimationFrame(nextFrame)
    }
  }, [])

  function readFirstCoveredTop(panelTop: number, height: number) {
    const isInTheMiddle = pressPoint == null && findAnchorNode() == null

    if (isInTheMiddle) {
      return height / 2
    }

    return readCoveredTop?.(panelTop) ?? null
  }

  // The side changes only when the button or the window moved. Rows that open
  // inside the panel must not throw it to the other side.
  const settleSide = useEffectEvent(function settleSide() {
    const card = cardNode.current?.getBoundingClientRect()
    const room = roomNode.current?.getBoundingClientRect()

    if (standing == null || card == null || room == null) {
      return
    }

    if (role != null) {
      silenceWindow(layerNode.current)
    }

    // A phone can take a moment to lay out a new window.
    if (card.height == 0) {
      return
    }

    let firstBox = box

    if (firstBox == null) {
      const firstLeft = mirrorLeft(0, room.width, card.width)

      // What is left over is how far the app's own style moves the panel.
      firstBox = {
        left: card.left - room.left - firstLeft,
        top: card.top - room.top,
        // Rounded up, or a part of a pixel would break the longest line.
        width: Math.ceil(card.width),
        height: Math.ceil(card.height),
      }
      setBox(firstBox)
      setCoveredTop(readFirstCoveredTop(card.top, firstBox.height))
    }

    tallestHeight.current = Math.max(tallestHeight.current, firstBox.height)
    setSide(
      pickPanelSide({
        anchor: standing.anchor,
        panelSize: { width: firstBox.width, height: tallestHeight.current },
        windowSize,
        side: wantedSide,
        gap,
      }),
    )
  })

  // biome-ignore lint/correctness/useExhaustiveDependencies: a turned phone or a narrower window can need another side
  useLayoutEffect(
    function settleBeforeNextPicture() {
      if (standing != null) {
        settleSide()
      }
    },
    [standing, windowWidth, windowHeight],
  )

  function rememberSize(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    if (box == null || isGrown == false) {
      return
    }

    const nextWidth = Math.ceil(width)
    const nextHeight = Math.ceil(height)

    tallestHeight.current = Math.max(tallestHeight.current, nextHeight)

    if (box.width != nextWidth || box.height != nextHeight) {
      setBox({ ...box, width: nextWidth, height: nextHeight })
    }
  }

  // The app can hand over new functions while the panel is open.
  const closeNow = useEffectEvent(function closeNow() {
    onClose()
  })

  const stepSideways = useEffectEvent(function stepSideways(
    step: SidewaysStep,
  ) {
    onSideways?.(step)
  })

  const markRow = useEffectEvent(function markRow(rowId: string | null) {
    setMarkedRow(rowId)
    onRowMark?.(rowId != null)
  })

  const listenToKeys = useEffectEvent(function listenToKeys() {
    return followPanelKeys({
      panel: cardNode.current,
      opener: openerRef?.current ?? anchorRef?.current,
      field: fieldRef?.current,
      keys,
      isRightToLeft,
      hasNeighbours: onSideways != null,
      onClose: function closeByKey() {
        closeNow()
      },
      onMark: function markByKey(rowId) {
        markRow(rowId)
      },
      onSideways: function stepByKey(step) {
        stepSideways(step)
      },
    })
  })

  const nameCard = useEffectEvent(function nameCard() {
    if (role != null) {
      nameRole(cardNode.current, role)
    }

    if (role == 'tooltip') {
      describeButton(findAnchorNode(), cardNode.current)
    }
  })

  useLayoutEffect(function readKeys() {
    nameCard()

    return listenToKeys()
  }, [])

  useEffect(
    function closeOnPressBeside() {
      if (isPageAlive == false) {
        return
      }

      return followPressOutside(
        [cardNode.current, anchorRef?.current],
        function closeByPress() {
          closeNow()
        },
      )
    },
    [isPageAlive, anchorRef],
  )

  const leavePicture = useEffectEvent(function leavePicture() {
    if (standing == null || place == null || isMotionReduced || !isLiquid) {
      return
    }

    shrinkPicture({
      panel: cardNode.current,
      isGrown,
      from: standing.anchor,
      to: frameCard(place, box),
      pose,
    })
  })

  useLayoutEffect(function shrinkWhenClosed() {
    clearShrinkingPicture()

    return function shrinkAfterClosing() {
      leavePicture()
    }
  }, [])

  function pickLooks() {
    const origin = standing?.origin ?? { left: 0, top: 0 }
    const room = {
      left: mirrorLeft(-origin.left, layerWidth, windowWidth),
      top: -origin.top,
      width: windowWidth,
      height: appWindow.height,
    }
    const widths = readPanelWidths({
      anchorWidth: standing?.anchor.width ?? 0,
      windowWidth,
      leastWidth,
      mostWidth,
      isAsWideAsAnchor,
    })

    if (place == null || standing == null) {
      return {
        room: [looks.standing, room, looks.unmeasured],
        card: [
          surface,
          looks.standing,
          { left: 0, top: 0, maxHeight: windowHeight - WINDOW_MARGIN * 2 },
          widths,
          style,
        ],
      }
    }

    const frame = frameCard(place, box)

    if (isGrown) {
      return {
        room: [looks.standing, room],
        card: [
          surface,
          looks.standing,
          pickHold(place, frame.height),
          widths,
          style,
          fade,
        ],
      }
    }

    return pickGrowingLooks(standing, frame)
  }

  // A panel above its button hangs from its lower end, so that a list that gets
  // shorter stays at the button.
  function pickHold(
    { left, top, maxHeight }: { left: number; top: number; maxHeight: number },
    height: number,
  ) {
    const shownLeft = mirrorLeft(left, windowWidth, box?.width ?? 0)

    if (side == 'top' && coveredTop == null) {
      const bottom = appWindow.height - top - height

      return { left: shownLeft, bottom, maxHeight }
    }

    return { left: shownLeft, top, maxHeight }
  }

  function pickGrowingLooks({ anchor, origin }: Standing, to: ShapeFrame) {
    const plate = pickPlateLook([surface, style])
    const { plateFrame, plateShare, wordsPlace, wordsShare } = readPanelPicture(
      { from: anchor, to, pose, borderWidth: plate.borderWidth },
    )
    const plateInnerWidth = plateFrame.width - plate.borderWidth * 2

    return {
      room: [
        looks.standing,
        looks.cutting,
        plate,
        {
          left: mirrorLeft(
            plateFrame.left - origin.left,
            layerWidth,
            plateFrame.width,
          ),
          top: plateFrame.top - origin.top,
          width: plateFrame.width,
          height: plateFrame.height,
        },
        { opacity: plateShare },
      ],
      card: [
        surface,
        style,
        looks.carried,
        {
          left: mirrorLeft(wordsPlace.left, plateInnerWidth, to.width),
          top: wordsPlace.top,
        },
        keepSize(to),
        { opacity: wordsShare },
      ],
    }
  }

  function pressOutside(event: GestureResponderEvent) {
    if (onPressOutside == null) {
      onClose()
      return
    }

    const { left, top } = readWindowPoint(event.nativeEvent)

    // From the top of the window that the button stands in.
    onPressOutside({ left, top: top + windowTop })
  }

  const shownLooks = pickLooks()
  let rows = children
  let cardName = label
  let windowName: string | undefined

  // A menu or a list has the name itself. Without a role the window around it
  // is the dialog that a screen reader hears of.
  if (role == null && isPageAlive == false) {
    cardName = undefined
    windowName = label
  }

  if (scrolls) {
    rows = (
      <ScrollView keyboardShouldPersistTaps="handled" style={looks.scroller}>
        {children}
      </ScrollView>
    )
  }

  const card = (
    <View
      accessibilityElementsHidden={isClosing}
      {...pickPageDirection(isRightToLeft)}
      importantForAccessibility={pickReading(isClosing)}
      pointerEvents={pickTouches(isClosing || ignoresTouches)}
      ref={roomNode}
      style={shownLooks.room}
    >
      <Animated.View
        accessibilityLabel={cardName}
        accessibilityRole={pickPhoneRole(role)}
        accessibilityViewIsModal={isPageAlive == false}
        nativeID={cardId}
        onBlur={onLeave}
        onFocus={onEnter}
        onLayout={rememberSize}
        onPointerEnter={onEnter}
        onPointerLeave={onLeave}
        ref={cardNode}
        style={shownLooks.card}
      >
        <sharedMarkedRow.Provider value={markedRow}>
          {rows}
        </sharedMarkedRow.Provider>
      </Animated.View>
    </View>
  )

  // Android gives no touch to what is outside a layer without a size, so on a
  // phone the layer only tells where it stands.
  if (isPageAlive && Platform.OS != 'web') {
    return (
      <>
        <View
          collapsable={false}
          pointerEvents="none"
          ref={layerNode}
          style={looks.layer}
        />
        {ignoresTouches == false && standing != null && (
          <PressBeside onPress={onClose} standing={standing} />
        )}
        {card}
      </>
    )
  }

  if (isPageAlive) {
    return (
      <View
        collapsable={false}
        pointerEvents="box-none"
        ref={layerNode}
        style={looks.layer}
      >
        {card}
      </View>
    )
  }

  return (
    <Modal
      accessibilityLabel={windowName}
      animationType="none"
      aria-labelledby={labelledBy}
      onRequestClose={goBack}
      transparent
      visible
    >
      <View collapsable={false} ref={layerNode} style={looks.window}>
        <WindowBackdrop onPress={pressOutside} style={looks.outside} />
        <WindowTop coversBars={false}>{card}</WindowTop>
      </View>
    </Modal>
  )
}

interface PressBesideProps {
  standing: Standing
  onPress: () => void
}

// Above and below the field, so the field itself can still be pressed.
function PressBeside({ standing, onPress }: PressBesideProps) {
  const looks = useLooks(describeLooks)
  const { width, height } = useWindowDimensions()
  const { anchor, origin } = standing
  const anchorBottom = anchor.top + anchor.height
  const left = mirrorLeft(-origin.left, 0, width)

  return (
    <>
      <Pressable
        accessible={false}
        onPress={onPress}
        style={[
          looks.standing,
          { left, top: -origin.top, width, height: anchor.top },
        ]}
      />
      <Pressable
        accessible={false}
        onPress={onPress}
        style={[
          looks.standing,
          {
            left,
            top: anchorBottom - origin.top,
            width,
            height: Math.max(height - anchorBottom, 0),
          },
        ]}
      />
    </>
  )
}

// The row that the keys chose while the focus stays in a field.
export const sharedMarkedRow = createContext<string | null>(null)

function isSameStanding(one: Standing, other: Standing): boolean {
  return (
    one.anchor.left == other.anchor.left &&
    one.anchor.top == other.anchor.top &&
    one.anchor.width == other.anchor.width &&
    one.anchor.height == other.anchor.height &&
    one.origin.left == other.origin.left &&
    one.origin.top == other.origin.top
  )
}

function frameCard(
  place: { left: number; top: number; maxHeight: number },
  box: ShapeFrame | null,
): ShapeFrame {
  // The app's margins move the panel away from its place.
  return {
    left: place.left + (box?.left ?? 0),
    top: place.top + (box?.top ?? 0),
    width: box?.width ?? 0,
    height: Math.min(box?.height ?? 0, place.maxHeight),
  }
}

// In a language from right to left, a phone reads "left" as "from the right".
function mirrorLeft(left: number, roomWidth: number, width: number): number {
  if (Platform.OS == 'web' || I18nManager.getConstants().isRTL == false) {
    return left
  }

  return roomWidth - left - width
}

function pickPhoneRole(role: PanelRole | undefined) {
  if (role == 'menu') {
    return 'menu'
  }

  return undefined
}

// A browser draws the panel outside the part of the page that says "rtl".
function pickPageDirection(isRightToLeft: boolean) {
  if (isRightToLeft) {
    return { dir: 'rtl' } as const
  }

  return {}
}

function pickReading(isClosing: boolean) {
  if (isClosing) {
    return 'no-hide-descendants'
  }

  return 'auto'
}

function pickTouches(isUntouchable: boolean) {
  if (isUntouchable) {
    return 'none'
  }

  return 'box-none'
}

// A width in percent would now be a part of the plate instead of the window.
function keepSize({ width, height }: ShapeFrame): ViewStyle {
  return {
    width,
    minWidth: width,
    maxWidth: width,
    height,
    minHeight: height,
    maxHeight: height,
  }
}

// It starts a little open, so the very first picture already answers the press.
const FIRST_PICTURE = 0.05

function pickGrowthGoal(isPlaced: boolean, isClosing: boolean): number {
  if (isClosing) {
    return 0
  }

  if (isPlaced == false) {
    return FIRST_PICTURE
  }

  return 1
}

function pickPlateLook(cardLook: StyleProp<ViewStyle>) {
  const look = StyleSheet.flatten(cardLook) ?? {}

  return {
    backgroundColor: look.backgroundColor,
    borderColor: look.borderColor,
    borderCurve: look.borderCurve,
    borderRadius: look.borderRadius,
    borderWidth: readPoints(look.borderWidth, 0),
    boxShadow: look.boxShadow,
  }
}

const FADE_MILLISECONDS = 150
const FADE_DISTANCE = 8

// Without the growing movement every panel fades in and rises a little.
function useClassicFade(isClassic: boolean, style: StyleProp<ViewStyle>) {
  const timeScale = useTimeScale()
  const isMotionReduced = useReducedMotion()
  const [progress] = useState(function createProgress() {
    return new Animated.Value(0)
  })

  useEffect(
    function fadeIn() {
      if (isClassic == false) {
        return
      }

      Animated.timing(progress, {
        toValue: 1,
        duration: FADE_MILLISECONDS * timeScale,
        useNativeDriver: canUseNativeDriver(),
      }).start()
    },
    [isClassic, progress, timeScale],
  )

  if (isClassic == false || isMotionReduced) {
    return null
  }

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [FADE_DISTANCE, 0],
  })

  // The rise comes on top of a move that the app gave the panel.
  const appMoves = StyleSheet.flatten(style)?.transform
  const rise = [{ translateY }]

  if (Array.isArray(appMoves)) {
    return { opacity: progress, transform: [...appMoves, ...rise] }
  }

  return { opacity: progress, transform: rise }
}

// A list under a field often opens when the keyboard is already there.
function readFirstKeyboardTop(): number {
  if (Platform.OS != 'android') {
    return Number.POSITIVE_INFINITY
  }

  return Keyboard.metrics()?.screenY ?? Number.POSITIVE_INFINITY
}

function useKeyboardTop() {
  const [keyboardTop, setKeyboardTop] = useState(readFirstKeyboardTop)

  useEffect(function followTheKeyboard() {
    function rememberTop(event: KeyboardEvent) {
      setKeyboardTop(event.endCoordinates.screenY)
    }

    function forgetTop() {
      setKeyboardTop(Number.POSITIVE_INFINITY)
    }

    const showing = Keyboard.addListener('keyboardDidShow', rememberTop)
    const hiding = Keyboard.addListener('keyboardDidHide', forgetTop)

    return function stopFollowing() {
      showing.remove()
      hiding.remove()
    }
  }, [])

  return keyboardTop
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    window: {
      ...StyleSheet.absoluteFill,
    },
    outside: {
      ...StyleSheet.absoluteFill,
      cursor: 'auto',
    },
    layer: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: 0,
      height: 0,
      zIndex: 1,
    },
    standing: {
      position: 'absolute',
      zIndex: 1,
      outlineWidth: 0,
    },
    unmeasured: {
      opacity: 0,
    },
    scroller: {
      flexGrow: 0,
      flexShrink: 1,
    },
    cutting: {
      overflow: 'hidden',
    },
    // The measured place already holds the app's margins and moves.
    carried: {
      position: 'absolute',
      marginTop: 0,
      marginBottom: 0,
      marginLeft: 0,
      marginRight: 0,
      marginStart: 0,
      marginEnd: 0,
      right: 'auto',
      bottom: 'auto',
      start: 'auto',
      end: 'auto',
      transform: [],
      borderColor: design.transparent,
      backgroundColor: design.transparent,
      boxShadow: 'none',
      outlineWidth: 0,
    },
  })

  return looks
}

prepareLooks(describeLooks)
