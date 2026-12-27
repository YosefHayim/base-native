import {
  type ComponentRef,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  type AccessibilityActionEvent,
  Animated,
  Easing,
  type GestureResponderEvent,
  Keyboard,
  type KeyboardEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Modal,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  Pressable,
  ScrollView,
  type StyleProp,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'

import { CloseMark } from './marks'
import { useModalRoom } from './modal-room'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

interface BottomSheetProps {
  open: boolean
  onOpenChange: (nextOpen: boolean) => void
  title: string
  closeLabel: string
  children: ReactNode
  footer?: ReactNode
  stops?: readonly number[]
  stop?: number
  defaultStop?: number
  onStopChange?: (nextStop: number) => void
  handleLabel?: string
  scrollable?: boolean
  bottomInset?: number
  style?: StyleProp<ViewStyle>
}

interface SheetHandleProps {
  label: string
  shownStop: number
  stops: readonly number[]
  onStopChange: (nextStop: number) => void
}

interface SheetBodyProps {
  children: ReactNode
  scrollable: boolean
  bottomInset: number
  isKeyboardUp: boolean
}

interface SheetFooterProps {
  children: ReactNode
  bottomInset: number
}

interface FocusedField {
  fieldTop: number
  fieldHeight: number
  bodyHeight: number
  scrolledBy: number
}

interface PressState {
  pressed: boolean
}

interface DragTouch {
  pageY: number
  milliseconds: number
}

interface SheetDrag {
  startPageY: number
  startShare: number
  share: number
  hasMoved: boolean
  touches: DragTouch[]
}

interface DraggedDistance {
  startShare: number
  draggedDown: number
  screenHeight: number
  highestStop: number
}

interface SheetRelease {
  share: number
  upwardSpeed: number
  stops: readonly number[]
}

interface WebDragLook extends ViewStyle {
  touchAction: 'none'
  userSelect: 'none'
}

// Every height is a share of the screen: 0 is closed and 1 is the full screen.
export const CLOSED_SHARE = 0

const DEFAULT_STOPS: readonly number[] = [0.4, 0.9]
const MOVE_MILLISECONDS = 280
const DRAG_START_DISTANCE = 4
const FLICK_PIXELS_PER_SECOND = 500
const FLICK_MILLISECONDS = 100
// The keyboard may push the sheet up to here, so its title stays below the
// status bar.
const HIGHEST_RAISED_SHARE = 0.9
const ROOM_UNDER_FIELD = 16

export function BottomSheet({
  open,
  onOpenChange,
  title,
  closeLabel,
  children,
  footer,
  stops = DEFAULT_STOPS,
  stop,
  defaultStop = Math.min(...stops),
  onStopChange,
  handleLabel = 'Sheet height',
  scrollable = true,
  bottomInset = 0,
  style,
}: BottomSheetProps) {
  const theme = useTheme()
  const looks = useLooks(describeLooks)
  const appWindow = useWindowDimensions()
  const keyboardTop = useKeyboardTop()
  const room = useModalRoom()
  const isMotionReduced = useReducedMotion()

  const dragRef = useRef<SheetDrag | null>(null)

  const [sheetShare] = useState(function createClosedShare() {
    return new Animated.Value(CLOSED_SHARE)
  })
  const [liftedShare] = useState(function createUnliftedShare() {
    return new Animated.Value(0)
  })
  const [screenHeight, setScreenHeight] = useState(appWindow.height)
  const [isMounted, setIsMounted] = useState(false)
  const [storedStop, setStoredStop] = useState(defaultStop)
  const [releaseCount, setReleaseCount] = useState(0)

  const isKeyboardUp = keyboardTop != null
  let keyboardTopInRoom = keyboardTop

  if (keyboardTop != null) {
    keyboardTopInRoom = keyboardTop - room.top
  }

  const coveredShare = pickCoveredShare(screenHeight, keyboardTopInRoom)

  const shownStop = stop ?? storedStop
  const raisedStop = pickRaisedStop(shownStop, coveredShare)
  const restingShare = pickRestingShare(open, raisedStop)
  const lowestHeight = pickLowestHeight(Math.min(...stops), coveredShare)
  const highestStop = Math.max(...stops)

  const wantedInset = Math.max(bottomInset, room.bottom)
  const shownInset = pickShownInset(wantedInset, isKeyboardUp)
  const bodyInset = pickBodyInset(shownInset, footer)

  if (open && isMounted == false) {
    setIsMounted(true)
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: a release runs this again, so a sheet whose app keeps its own stop goes back to it
  useEffect(
    function moveToRestingShare() {
      const isDragged = dragRef.current != null

      if (isMounted == false || isDragged) {
        return
      }

      function unmountClosedSheet({ finished }: { finished: boolean }) {
        if (finished && restingShare == CLOSED_SHARE) {
          setIsMounted(false)
          setStoredStop(defaultStop)
        }
      }

      Animated.timing(sheetShare, {
        toValue: restingShare,
        duration: pickMotionMilliseconds(isMotionReduced, MOVE_MILLISECONDS),
        easing: Easing.out(Easing.cubic),
        // The list and the footer must fit the sheet at every height, and the
        // native driver cannot change a height.
        useNativeDriver: false,
      }).start(unmountClosedSheet)
    },
    [
      defaultStop,
      isMotionReduced,
      isMounted,
      releaseCount,
      restingShare,
      sheetShare,
    ],
  )

  useEffect(
    function liftAboveKeyboard() {
      Animated.timing(liftedShare, {
        toValue: coveredShare,
        duration: pickMotionMilliseconds(isMotionReduced, MOVE_MILLISECONDS),
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start()
    },
    [coveredShare, isMotionReduced, liftedShare],
  )

  function measureScreen(event: LayoutChangeEvent) {
    setScreenHeight(event.nativeEvent.layout.height)
  }

  function closeSheet() {
    onOpenChange(false)
  }

  function changeStop(nextStop: number) {
    if (nextStop == shownStop) {
      return
    }

    setStoredStop(nextStop)
    onStopChange?.(nextStop)
  }

  function claimTouch() {
    return true
  }

  function startDrag(event: GestureResponderEvent) {
    const { pageY, timestamp } = event.nativeEvent

    sheetShare.stopAnimation(function rememberStart(startShare) {
      dragRef.current = {
        startPageY: pageY,
        startShare,
        share: startShare,
        hasMoved: false,
        touches: [{ pageY, milliseconds: timestamp }],
      }
    })

    if (isKeyboardUp) {
      Keyboard.dismiss()
    }
  }

  function dragSheet(event: GestureResponderEvent) {
    const drag = dragRef.current

    if (drag == null) {
      return
    }

    const { pageY, timestamp } = event.nativeEvent
    const draggedDown = pageY - drag.startPageY

    if (Math.abs(draggedDown) >= DRAG_START_DISTANCE) {
      drag.hasMoved = true
    }

    drag.touches.push({ pageY, milliseconds: timestamp })
    drag.share = pickDraggedShare({
      startShare: drag.startShare,
      draggedDown,
      screenHeight,
      highestStop,
    })
    sheetShare.setValue(drag.share)
  }

  function releaseSheet(event: GestureResponderEvent) {
    const drag = dragRef.current

    if (drag == null) {
      return
    }

    dragRef.current = null
    setReleaseCount(releaseCount + 1)

    if (drag.hasMoved == false) {
      changeStop(pickPressedStop(shownStop, stops))
      return
    }

    const upwardSpeed = readUpwardSpeed(
      drag.touches,
      event.nativeEvent.timestamp,
    )
    const nextStop = pickReleasedStop({ share: drag.share, upwardSpeed, stops })

    if (nextStop == CLOSED_SHARE) {
      closeSheet()
      return
    }

    changeStop(nextStop)
  }

  function refuseToEndDrag() {
    return false
  }

  function pickCloseLook({ pressed }: PressState) {
    if (pressed) {
      return [looks.close, looks.closePressed]
    }

    return looks.close
  }

  if (isMounted == false) {
    return null
  }

  const backdropOpacity = sheetShare.interpolate({
    inputRange: [CLOSED_SHARE, highestStop],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  })
  const sheetTop = sheetShare.interpolate({
    inputRange: [CLOSED_SHARE, 1],
    outputRange: ['100%', '0%'],
  })
  const sheetBottom = liftedShare.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  })

  const backdrop = (
    <Animated.View style={[looks.backdrop, { opacity: backdropOpacity }]}>
      <Pressable
        accessible={false}
        aria-hidden
        focusable={false}
        style={looks.backdropPress}
        tabIndex={-1}
        onPress={closeSheet}
      />
    </Animated.View>
  )

  // The screen of the sheet starts below the status bar and clips. A backdrop
  // that covers the bar stands behind it and gets the presses beside the sheet.
  let screenTouches: 'auto' | 'box-none' = 'auto'

  if (room.coversBars) {
    screenTouches = 'box-none'
  }

  return (
    <Modal
      accessibilityLabel={title}
      animationType="none"
      navigationBarTranslucent={room.coversBars}
      statusBarTranslucent={room.coversBars}
      transparent
      visible
      onRequestClose={closeSheet}
    >
      {room.coversBars && backdrop}

      <View
        pointerEvents={screenTouches}
        style={[looks.screen, { marginTop: room.top }]}
        onLayout={measureScreen}
      >
        {room.coversBars == false && backdrop}

        <Animated.View
          accessibilityViewIsModal
          style={[
            looks.sheet,
            // Below its lowest stop the sheet slides away instead of shrinking.
            {
              top: sheetTop,
              bottom: sheetBottom,
              minHeight: `${lowestHeight * 100}%`,
            },
            style,
          ]}
          onAccessibilityEscape={closeSheet}
        >
          <View
            style={[looks.header, WEB_DRAG_LOOK]}
            onResponderGrant={startDrag}
            onResponderMove={dragSheet}
            onResponderRelease={releaseSheet}
            onResponderTerminate={releaseSheet}
            onResponderTerminationRequest={refuseToEndDrag}
            onStartShouldSetResponder={claimTouch}
          >
            <SheetHandle
              label={handleLabel}
              shownStop={shownStop}
              stops={stops}
              onStopChange={changeStop}
            />

            <View style={looks.titleRow}>
              <Text
                accessibilityRole="header"
                numberOfLines={2}
                style={looks.title}
              >
                {title}
              </Text>
              <Pressable
                accessibilityLabel={closeLabel}
                accessibilityRole="button"
                hitSlop={theme.actionGap}
                style={pickCloseLook}
                onPress={closeSheet}
              >
                <CloseMark color={theme.secondaryForeground} />
              </Pressable>
            </View>
          </View>

          <SheetBody
            bottomInset={bodyInset}
            isKeyboardUp={isKeyboardUp}
            scrollable={scrollable}
          >
            {children}
          </SheetBody>
          <SheetFooter bottomInset={shownInset}>{footer}</SheetFooter>
        </Animated.View>
      </View>
    </Modal>
  )
}

function SheetHandle({
  label,
  shownStop,
  stops,
  onStopChange,
}: SheetHandleProps) {
  const looks = useLooks(describeLooks)
  const shownPercent = Math.round(shownStop * 100)

  function raiseSheet() {
    onStopChange(pickHigherStop(shownStop, stops))
  }

  function lowerSheet() {
    onStopChange(pickLowerStop(shownStop, stops))
  }

  function pressHandle() {
    onStopChange(pickPressedStop(shownStop, stops))
  }

  function handleKeyDown(event: KeyDownEvent) {
    if (event.nativeEvent.key == 'Enter') {
      pressHandle()
    }

    if (event.nativeEvent.key == 'ArrowUp') {
      event.preventDefault()
      raiseSheet()
    }

    if (event.nativeEvent.key == 'ArrowDown') {
      event.preventDefault()
      lowerSheet()
    }
  }

  function handleScreenReaderAction(event: AccessibilityActionEvent) {
    if (event.nativeEvent.actionName == 'activate') {
      pressHandle()
    }

    if (event.nativeEvent.actionName == 'increment') {
      raiseSheet()
    }

    if (event.nativeEvent.actionName == 'decrement') {
      lowerSheet()
    }
  }

  // The header around it takes the touches, so a fast drag cannot slip off the
  // small handle.
  return (
    <View
      accessible
      accessibilityActions={HANDLE_ACTIONS}
      accessibilityLabel={label}
      accessibilityRole="adjustable"
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={shownPercent}
      aria-valuetext={`${shownPercent}%`}
      style={looks.handle}
      tabIndex={0}
      onAccessibilityAction={handleScreenReaderAction}
      onKeyDown={handleKeyDown}
    >
      <View style={looks.handleBar} />
    </View>
  )
}

function SheetBody({
  children,
  scrollable,
  bottomInset,
  isKeyboardUp,
}: SheetBodyProps) {
  const theme = useTheme()
  const looks = useLooks(describeLooks)

  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null)
  const scrolledByRef = useRef(0)

  function rememberScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    scrolledByRef.current = event.nativeEvent.contentOffset.y
  }

  // The keyboard makes the body shorter, which can push the focused field out
  // of view.
  function keepFieldInView(event: LayoutChangeEvent) {
    if (isKeyboardUp == false) {
      return
    }

    const bodyHeight = event.nativeEvent.layout.height
    const focusedField = TextInput.State.currentlyFocusedInput()
    const scrolledContent = scrollRef.current?.getInnerViewRef()

    if (focusedField == null || scrolledContent == null) {
      return
    }

    focusedField.measureLayout(
      scrolledContent,
      function scrollToField(_fieldLeft, fieldTop, _fieldWidth, fieldHeight) {
        const nextScroll = pickFieldScroll({
          fieldTop,
          fieldHeight,
          bodyHeight,
          scrolledBy: scrolledByRef.current,
        })

        scrollRef.current?.scrollTo({ y: nextScroll, animated: false })
      },
    )
  }

  if (scrollable == false) {
    return (
      <View style={[looks.body, { paddingBottom: bottomInset }]}>
        {children}
      </View>
    )
  }

  return (
    <ScrollView
      ref={scrollRef}
      contentContainerStyle={[
        looks.scrolledContent,
        { paddingBottom: theme.dialogGap + bottomInset },
      ]}
      keyboardShouldPersistTaps="handled"
      scrollEventThrottle={16}
      style={looks.body}
      onLayout={keepFieldInView}
      onScroll={rememberScroll}
    >
      {children}
    </ScrollView>
  )
}

function SheetFooter({ children, bottomInset }: SheetFooterProps) {
  const theme = useTheme()
  const looks = useLooks(describeLooks)

  if (children == null) {
    return null
  }

  return (
    <View
      style={[
        looks.footer,
        { paddingBottom: theme.dialogPadding + bottomInset },
      ]}
    >
      {children}
    </View>
  )
}

// How far down the screen the keyboard starts, or null while it is away. A
// browser makes room for its own keyboard.
function useKeyboardTop() {
  const [keyboardTop, setKeyboardTop] = useState<number | null>(null)

  useEffect(function followKeyboard() {
    if (Platform.OS == 'web') {
      return
    }

    function rememberKeyboard(event: KeyboardEvent) {
      setKeyboardTop(event.endCoordinates.screenY)
    }

    function forgetKeyboard() {
      setKeyboardTop(null)
    }

    const { shown, hidden } = pickKeyboardEvents()
    const shownListener = Keyboard.addListener(shown, rememberKeyboard)
    const hiddenListener = Keyboard.addListener(hidden, forgetKeyboard)

    return function stopFollowing() {
      shownListener.remove()
      hiddenListener.remove()
    }
  }, [])

  return keyboardTop
}

// Android only tells once the keyboard has finished moving.
function pickKeyboardEvents() {
  if (Platform.OS == 'ios') {
    return { shown: 'keyboardWillShow', hidden: 'keyboardWillHide' } as const
  }

  return { shown: 'keyboardDidShow', hidden: 'keyboardDidHide' } as const
}

// On Android the screen can already be shorter because of the keyboard. Then
// nothing is covered.
export function pickCoveredShare(
  screenHeight: number,
  keyboardTop: number | null,
): number {
  if (keyboardTop == null || keyboardTop >= screenHeight) {
    return 0
  }

  return (screenHeight - keyboardTop) / screenHeight
}

export function pickRaisedStop(stop: number, coveredShare: number): number {
  const highestShare = Math.max(stop, HIGHEST_RAISED_SHARE)

  return Math.min(stop + coveredShare, highestShare)
}

export function pickLowestHeight(
  lowestStop: number,
  coveredShare: number,
): number {
  const heightAboveKeyboard =
    pickRaisedStop(lowestStop, coveredShare) - coveredShare

  return Math.max(heightAboveKeyboard, 0)
}

export function pickShownInset(
  bottomInset: number,
  isKeyboardUp: boolean,
): number {
  if (isKeyboardUp) {
    return 0
  }

  return bottomInset
}

export function pickBodyInset(shownInset: number, footer: ReactNode): number {
  if (footer == null) {
    return shownInset
  }

  return 0
}

export function pickFieldScroll({
  fieldTop,
  fieldHeight,
  bodyHeight,
  scrolledBy,
}: FocusedField): number {
  const lowestNeeded = fieldTop + fieldHeight + ROOM_UNDER_FIELD
  const lowestVisible = scrolledBy + bodyHeight

  if (lowestNeeded <= lowestVisible) {
    return scrolledBy
  }

  // A field taller than the body shows its top.
  return Math.min(lowestNeeded - bodyHeight, fieldTop)
}

function pickRestingShare(open: boolean, raisedStop: number): number {
  if (open) {
    return raisedStop
  }

  return CLOSED_SHARE
}

export function pickDraggedShare({
  startShare,
  draggedDown,
  screenHeight,
  highestStop,
}: DraggedDistance): number {
  const draggedShare = startShare - draggedDown / screenHeight
  // The keyboard can hold the sheet above its highest stop.
  const highestShare = Math.max(highestStop, startShare)

  if (draggedShare > highestShare) {
    return highestShare
  }

  if (draggedShare < CLOSED_SHARE) {
    return CLOSED_SHARE
  }

  return draggedShare
}

// Only the last moment counts, so a finger that stops before it lets go is not
// a flick.
export function readUpwardSpeed(
  touches: readonly DragTouch[],
  releaseMilliseconds: number,
): number {
  const recentTouches = touches.filter(function isRecent(touch) {
    return releaseMilliseconds - touch.milliseconds <= FLICK_MILLISECONDS
  })
  const firstTouch = recentTouches.at(0)
  const lastTouch = recentTouches.at(-1)

  if (firstTouch == null || lastTouch == null) {
    return 0
  }

  const seconds = (lastTouch.milliseconds - firstTouch.milliseconds) / 1000

  if (seconds == 0) {
    return 0
  }

  return (firstTouch.pageY - lastTouch.pageY) / seconds
}

export function pickReleasedStop({
  share,
  upwardSpeed,
  stops,
}: SheetRelease): number {
  const restingPlaces = [CLOSED_SHARE, ...stops]

  if (upwardSpeed >= FLICK_PIXELS_PER_SECOND) {
    return pickHigherStop(share, stops)
  }

  if (upwardSpeed <= -FLICK_PIXELS_PER_SECOND) {
    return pickLowerStop(share, restingPlaces)
  }

  return pickNearestStop(share, restingPlaces)
}

function pickNearestStop(share: number, stops: readonly number[]): number {
  let nearestStop = Math.min(...stops)

  for (const stop of stops) {
    if (Math.abs(stop - share) < Math.abs(nearestStop - share)) {
      nearestStop = stop
    }
  }

  return nearestStop
}

export function pickHigherStop(
  share: number,
  stops: readonly number[],
): number {
  const higherStops = stops.filter(function isHigher(stop) {
    return stop > share
  })

  if (higherStops.length == 0) {
    return Math.max(...stops)
  }

  return Math.min(...higherStops)
}

export function pickLowerStop(share: number, stops: readonly number[]): number {
  const lowerStops = stops.filter(function isLower(stop) {
    return stop < share
  })

  if (lowerStops.length == 0) {
    return Math.min(...stops)
  }

  return Math.max(...lowerStops)
}

export function pickPressedStop(
  shownStop: number,
  stops: readonly number[],
): number {
  if (shownStop >= Math.max(...stops)) {
    return Math.min(...stops)
  }

  return pickHigherStop(shownStop, stops)
}

const HANDLE_ACTIONS = [
  { name: 'activate' },
  { name: 'increment' },
  { name: 'decrement' },
]

// Without these a browser scrolls the page behind, or selects the title, while
// the sheet is dragged. React Native has no types for them on a view.
const WEB_DRAG_LOOK: WebDragLook = { touchAction: 'none', userSelect: 'none' }

const SHEET_MAX_WIDTH = 560
const HANDLE_BAR_HEIGHT = 5

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    screen: {
      flex: 1,
      overflow: 'hidden',
    },
    backdrop: {
      ...StyleSheet.absoluteFill,
      backgroundColor: theme.scrim,
    },
    backdropPress: {
      flex: 1,
    },
    sheet: {
      position: 'absolute',
      start: 0,
      end: 0,
      bottom: 0,
      maxWidth: SHEET_MAX_WIDTH,
      marginHorizontal: 'auto',
      overflow: 'hidden',
      borderWidth: 1,
      borderBottomWidth: 0,
      borderColor: theme.border,
      borderTopStartRadius: theme.radiusExtraLarge,
      borderTopEndRadius: theme.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: theme.background,
      boxShadow: theme.sheetShadow,
    },
    header: {
      paddingHorizontal: theme.dialogPadding,
      paddingBottom: theme.dialogGap,
    },
    handle: {
      alignSelf: 'center',
      alignItems: 'center',
      justifyContent: 'center',
      width: 96,
      height: theme.controlHeightExtraSmall,
      marginTop: 2,
      borderRadius: theme.radiusMedium,
    },
    handleBar: {
      width: 40,
      height: HANDLE_BAR_HEIGHT,
      borderRadius: HANDLE_BAR_HEIGHT / 2,
      backgroundColor: theme.ring,
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.dialogGap,
      marginTop: theme.captionGap,
    },
    title: {
      flex: 1,
      color: theme.foreground,
      fontSize: theme.titleSize,
      fontWeight: '600',
    },
    close: {
      alignItems: 'center',
      justifyContent: 'center',
      width: theme.controlHeightSmall,
      height: theme.controlHeightSmall,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.secondary,
    },
    closePressed: {
      backgroundColor: theme.secondaryPressed,
    },
    body: {
      flex: 1,
    },
    scrolledContent: {
      paddingHorizontal: theme.dialogPadding,
    },
    footer: {
      paddingTop: theme.dialogGap,
      paddingHorizontal: theme.dialogPadding,
      borderTopWidth: 1,
      borderTopColor: theme.border,
      backgroundColor: theme.background,
    },
  })

  return looks
}

prepareLooks(describeLooks)
