// How toasts work: their pile, timing, drags and places. How they look is in
// toast.tsx.
import {
  type ComponentType,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import {
  AccessibilityInfo,
  Animated,
  type ColorValue,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import type { PressedButton } from '../../buttons/pressed-button'
import type { Design } from '../../design/design/design'
import { TOUCH_SIDE } from '../../design/design/design'
import { useDesign } from '../../design/design-provider'
import type { SharedWords, SomeWords } from '../../design/language'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion, useTimeScale } from '../../hooks/use-reduced-motion'
import { useSelectionMotion } from '../../hooks/use-selection-motion'
import { useSharedWords } from '../../hooks/use-words'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import { type LeaveTimer, startLeaveTimer } from '../leave-timer'
import { usePilePlace } from '../use-pile-place'
import { usePileSpread } from '../use-pile-spread'
import {
  swipePlateLook,
  swipeWordsLook,
  type ToastEdge,
  useSwipeAway,
} from '../use-swipe-away'
import { useToastFlight } from '../use-toast-flight'
import { ToastFlight } from './flight'
import type { ToastOpening } from './flight-plan'
import { PageToastFloor } from './page-floor'
import {
  findFrontToast,
  type PilePlace,
  placeToasts,
  readSpreadHeight,
} from './pile-places'
import { pickToastPlace } from './places'
import { readRoute } from './route'
import { SharedEdge, type SharedToast, SharedToastContext } from './share'
import {
  pickStayMilliseconds,
  type ShownToast,
  type ToastMemory,
  type ToastVariant,
  toast,
  toastShelf,
} from './shelf'
import {
  MovedToaster,
  useDialogPlaces,
  useToastFloor,
  useToastWindow,
} from './window'

export type ToastPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right'

interface ToastPlaceProps {
  position?: ToastPosition
  topInset?: number
  bottomInset?: number
  style?: StyleProp<ViewStyle>
}

export interface ToastViewportProps extends ToastPlaceProps {
  children: ReactNode
}

export interface ToasterProps extends ToastPlaceProps {
  // How long a toast stays, in milliseconds.
  duration?: number
  showCloseButton?: boolean
  words?: SomeWords<Pick<SharedWords, 'close'>>
  // Only toasts with the same toasterId show here.
  toasterId?: string
  entrance?: EntrancePreset
}

export interface ToastProps {
  children: ReactNode
  variant?: ToastVariant
  // Leaves by itself after this many milliseconds. Needs onClose.
  duration?: number | null | undefined
  // From 0 to 1, shown as a bar.
  progressPortion?: number | null | undefined
  progressLabel?: string | null | undefined
  onClose?: () => void
  style?: StyleProp<ViewStyle>
}

// The place of a toast in the pile of its toaster.
interface PileSeat {
  place: PilePlace | null
  // In a dialog the place is only known once the toast is measured.
  isPlaced: boolean
  isSpread: boolean
  // Spreads the pile for a finger. Null when nothing is covered.
  onOpen: (() => void) | null
  onArrive: () => void
  onMeasure: (height: number) => void
}

interface LiquidSeat extends PileSeat {
  button: PressedButton | null
  onDismiss: () => void
}

// What a toaster hands to the card of each of its toasts.
export interface ToastCardProps {
  // Null where every toast has a room of its own, one below the other.
  pileSeat: PileSeat | null
  shownToast: ShownToast
  usualDuration: number
  showCloseButton: boolean
  closeLabel: string
}

interface ToastPlateState {
  round: number
  isLeaving: boolean
  // Left out for a toast that an app draws itself.
  memory?: ToastMemory
  seat?: LiquidSeat | null
  // The person took it back, so it runs back into its button.
  undoneRef?: RefObject<boolean>
}

export interface ToastPlateProps
  extends Omit<ToastProps, 'progressPortion' | 'progressLabel'>,
    ToastPlateState {}

interface ToasterLooks {
  viewport: ViewStyle
  toasts: ViewStyle
  room: ViewStyle
}

interface ToastPlateLooks {
  room: ViewStyle
  plate: ViewStyle
  destructivePlate: ViewStyle
  clearPlate: ViewStyle
  contents: ViewStyle
  shadow: ViewStyle
}

interface ToasterBoxProps extends ToasterProps {
  looks: ToasterLooks
  Card: ComponentType<ToastCardProps>
}

interface ToastViewportBoxProps extends ToastViewportProps {
  looks: ToasterLooks
}

interface ToastPlateBoxProps extends Omit<ToastPlateProps, 'children'> {
  looks: ToastPlateLooks
  children: ReactNode
}

interface ToastSignProps {
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface ToastWordsProps {
  children?: ReactNode
  style?: StyleProp<TextStyle>
}

interface ToastWordsBoxProps {
  isPressable: boolean
  style: StyleProp<ViewStyle>
  onPress: () => void
  children: ReactNode
}

interface ToastProgressTrackProps {
  portion: number
  style: StyleProp<ViewStyle>
  fillStyle: StyleProp<ViewStyle>
  restStyle: StyleProp<ViewStyle>
}

interface ToastCloseButtonProps {
  label: string | undefined
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface ToastActionButtonProps {
  style: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  // What the app passed, which wins over the look while pressed too.
  ownStyle: StyleProp<ViewStyle>
  onPress: () => void
  children: ReactNode
}

interface FlightLook {
  buttonColor: string | null
  toastColor: ColorValue
  toastEdge: ColorValue
  design: Design
}

const USUAL_STAY_MILLISECONDS = 4000
const MOVE_MILLISECONDS = 160
const SLIDE_DISTANCE = 12

// Moves a toaster into the window that lies over it, if one does.
export function ToasterBox(toaster: ToasterBoxProps) {
  const { toastWindow, isVisiting } = useToastWindow()

  if (toastWindow == null) {
    return (
      <PageToastFloor>
        <PlacedToaster {...toaster} />
      </PageToastFloor>
    )
  }

  return (
    <MovedToaster
      isVisiting={isVisiting}
      toasterId={toaster.toasterId}
      toastWindow={toastWindow}
    >
      <PlacedToaster {...toaster} />
    </MovedToaster>
  )
}

function PlacedToaster({
  looks,
  Card,
  position = 'bottom-center',
  duration = USUAL_STAY_MILLISECONDS,
  showCloseButton = true,
  words: passedWords,
  topInset = 0,
  bottomInset = 0,
  toasterId,
  style,
  entrance,
}: ToasterBoxProps) {
  const design = useDesign()
  const words = useSharedWords(passedWords)
  const key = useId()
  const shownToasts = useShownToasts()
  const dialog = useDialogPlaces()
  const floor = useToastFloor()
  const [listHeight, setListHeight] = useState(0)
  const [pileWidth, setPileWidth] = useState(0)
  const [heights, setHeights] = useState<Record<string, number>>({})
  const [arrivedIds, setArrivedIds] = useState<readonly string[]>([])
  const ownToasts = shownToasts.filter(function isOwn(shownToast) {
    return shownToast.toasterId == toasterId
  })
  const { isSpread, pileNode, openByFinger, pileHandlers } = usePileSpread(
    ownToasts.length,
  )
  const selectionMotion = useSelectionMotion()
  const isMotionReduced = useReducedMotion()
  const isPile = selectionMotion == 'liquid' && isMotionReduced == false

  const isNewest = useSyncExternalStore(
    toastShelf.subscribe,
    function readIsNewest() {
      return toastShelf.isNewestToaster({ key, toasterId })
    },
    showNothingYet,
  )

  useEffect(
    function joinShelf() {
      return toastShelf.addToaster({ key, toasterId })
    },
    [key, toasterId],
  )

  const pile = {
    toasts: ownToasts.map(function describeInPile({ id, isLeaving }) {
      return {
        id,
        height: heights[id] ?? 0,
        isCovering: arrivedIds.includes(id) && isLeaving == false,
      }
    }),
    width: pileWidth,
    gap: design.actionGap,
    isSpread,
  }
  let toastsHeight = listHeight

  if (isPile) {
    toastsHeight = findFrontToast(pile.toasts)?.height ?? 0
  }

  const paddingUnderToasts =
    design.dialogGap + Math.max(bottomInset, floor.height)
  let wantedEdge = readEdge(position)

  if (floor.keepsToastsAtBottom) {
    wantedEdge = 'bottom'
  }

  let toastsReach = 0

  if (isNewest && ownToasts.length > 0 && wantedEdge == 'bottom') {
    // The sheet's own gap parts this room from what is above it.
    toastsReach = paddingUnderToasts + toastsHeight
  }

  const { tellToastsReach } = floor

  useEffect(
    function makeRoomInSheet() {
      tellToastsReach(toastsReach)

      return function giveRoomBack() {
        tellToastsReach(0)
      }
    },
    [tellToastsReach, toastsReach],
  )

  if (isNewest == false) {
    return null
  }

  function measureToasts(event: LayoutChangeEvent) {
    setListHeight(event.nativeEvent.layout.height)
    setPileWidth(event.nativeEvent.layout.width)
  }

  function pickPlace() {
    if (dialog == null) {
      let paddingTop = design.dialogGap

      if (floor.isUnderStatusBar) {
        paddingTop += topInset
      }

      return {
        edge: wantedEdge,
        look: { paddingTop, paddingBottom: paddingUnderToasts },
      }
    }

    const { edge, distance } = pickToastPlace({
      dialog,
      wantedEdge,
      toastsHeight,
      gap: design.dialogGap,
      topInset,
      bottomInset,
    })

    return { edge, look: { [edge]: distance } }
  }

  const { edge, look } = pickPlace()
  const alignLook = pickAlignLook(position)
  // Where they fit is only known once they are drawn.
  const isWaitingForSize = dialog != null && toastsHeight == 0

  if (isPile) {
    const places = placeToasts({ ...pile, edge })
    const hasCovered = places.some(function isCovered({ depth }) {
      return depth > 0
    })
    let pileHeight = toastsHeight
    let onOpen: (() => void) | null = null

    if (isSpread) {
      pileHeight = readSpreadHeight({ ...pile, edge })
    }

    if (hasCovered && isSpread == false) {
      onOpen = openByFinger
    }

    return (
      <Entrance
        pointerEvents="box-none"
        preset={entrance}
        style={[looks.viewport, alignLook, pickEdgeLook(edge), look, style]}
      >
        <View
          {...pileHandlers}
          pointerEvents="box-none"
          ref={pileNode}
          style={[
            looks.room,
            { height: pileHeight },
            isWaitingForSize && placeLooks.unseen,
          ]}
          onLayout={measureToasts}
        >
          <SharedEdge value={edge}>
            {ownToasts.map(function showToastCard(shownToast, order) {
              const place = places[order] ?? null
              const { id } = shownToast

              function handleArrive() {
                setArrivedIds(function addArrived(ids) {
                  return [...ids, id]
                })
              }

              function handleMeasure(height: number) {
                setHeights(function rememberHeight(knownHeights) {
                  return { ...knownHeights, [id]: height }
                })
              }

              return (
                <Card
                  closeLabel={words.close}
                  key={id}
                  pileSeat={{
                    place,
                    isPlaced: isWaitingForSize == false,
                    isSpread,
                    onOpen,
                    onArrive: handleArrive,
                    onMeasure: handleMeasure,
                  }}
                  shownToast={shownToast}
                  showCloseButton={showCloseButton}
                  usualDuration={duration}
                />
              )
            })}
          </SharedEdge>
        </View>
      </Entrance>
    )
  }

  return (
    <Entrance
      pointerEvents="box-none"
      preset={entrance}
      style={[looks.viewport, pickEdgeLook(edge), look, style]}
    >
      <View
        pointerEvents="box-none"
        style={[looks.toasts, alignLook, isWaitingForSize && placeLooks.unseen]}
        onLayout={measureToasts}
      >
        <SharedEdge value={edge}>
          {ownToasts.map(function showToastCard(shownToast) {
            return (
              <Card
                closeLabel={words.close}
                key={shownToast.id}
                pileSeat={null}
                shownToast={shownToast}
                showCloseButton={showCloseButton}
                usualDuration={duration}
              />
            )
          })}
        </SharedEdge>
      </View>
    </Entrance>
  )
}

// What toast() has called for, for an app that draws its toasts itself.
export function useToast() {
  const shownToasts = useShownToasts()

  const toasts = shownToasts.filter(function isStaying(shownToast) {
    return shownToast.isLeaving == false
  })

  return { toasts, toast, dismiss: toast.dismiss }
}

function useShownToasts() {
  return useSyncExternalStore(
    toastShelf.subscribe,
    toastShelf.readToasts,
    readNoToasts,
  )
}

// The time, the voice and the presses of one toast of a toaster.
export function useToastCard({
  pileSeat,
  shownToast,
  usualDuration,
}: ToastCardProps) {
  const { id, title, variant, description } = shownToast

  const duration = pickStayMilliseconds({
    variant,
    duration: shownToast.duration,
    usualDuration,
  })

  // An iPhone says nothing by itself when an alert appears.
  useEffect(
    function sayToastOnIphone() {
      const spokenWords = `${title}. ${description ?? ''}`

      if (
        Platform.OS == 'ios' &&
        toastShelf.isNewToHear(shownToast.memory, spokenWords)
      ) {
        AccessibilityInfo.announceForAccessibility(spokenWords)
      }
    },
    [description, title, shownToast.memory],
  )

  function removeToast() {
    toastShelf.removeToast(id)
  }

  function dismissToast() {
    toast.dismiss(id)
  }

  function pressWords() {
    if (pileSeat?.onOpen != null) {
      pileSeat.onOpen()
      return
    }

    dismissToast()
  }

  const undoneRef = useRef(false)

  // Dismissed first, so an action can show the same toast again.
  function runAction() {
    undoneRef.current = true
    toast.dismiss(id)
    shownToast.onActionPress?.()
  }

  function takeSeat() {
    if (pileSeat == null) {
      return null
    }

    return {
      ...pileSeat,
      button: shownToast.button,
      onDismiss: dismissToast,
    }
  }

  const plate = {
    duration,
    isLeaving: shownToast.isLeaving,
    memory: shownToast.memory,
    round: shownToast.round,
    seat: takeSeat(),
    undoneRef,
    variant,
    onClose: removeToast,
  }

  return { plate, pressWords, runAction }
}

// A place on the screen for toasts that an app draws itself.
export function ToastViewportBox({
  looks,
  children,
  position = 'bottom-center',
  topInset = 0,
  bottomInset = 0,
  style,
}: ToastViewportBoxProps) {
  const design = useDesign()
  const edge = readEdge(position)

  const insetLook = {
    paddingTop: design.dialogGap + topInset,
    paddingBottom: design.dialogGap + bottomInset,
  }

  return (
    <View
      pointerEvents="box-none"
      style={[
        looks.viewport,
        looks.toasts,
        pickEdgeLook(edge),
        pickAlignLook(position),
        insetLook,
        style,
      ]}
    >
      <SharedEdge value={edge}>{children}</SharedEdge>
    </View>
  )
}

export function ToastPlateBox({
  looks,
  children,
  variant = 'default',
  duration = null,
  onClose,
  round,
  isLeaving,
  memory,
  seat = null,
  undoneRef,
  style,
}: ToastPlateBoxProps) {
  const design = useDesign()
  const timeScale = useTimeScale()
  const edge = useContext(SharedEdge)

  // One that was on the screen already starts in full view.
  let startShare = 0

  if (memory?.hasArrived) {
    startShare = 1
  }

  const opacity = useAnimatedValue(startShare)
  const presence = useAnimatedValue(startShare)
  const room = useAnimatedValue(1)
  const [plateHeight, setPlateHeight] = useState(0)
  // A toast that changes starts a new round, so it takes its room again.
  const [foldingRound, setFoldingRound] = useState<number | null>(null)
  const isFolding = foldingRound == round
  const leaveTimerRef = useRef<LeaveTimer | null>(null)
  const onCloseRef = useRef(onClose)

  const roomRef = useRef<ViewInstance>(null)
  const hasArrived = useRef(false)

  const canBeDismissed = onClose != null
  const isPlaced = seat == null || seat.isPlaced
  const moveMilliseconds = MOVE_MILLISECONDS * timeScale

  const {
    flight,
    isDrop,
    moves: flightMoves,
    ...flights
  } = useToastFlight({
    button: seat?.button ?? null,
    onMeet: function meetPile() {
      seat?.onArrive()
    },
    onReturned: tellIsGone,
  })
  const pileLooks = usePilePlace(seat?.place ?? null)

  function pickSwipeAnswer() {
    if (canBeDismissed) {
      return foldRoom
    }

    return null
  }

  const {
    isHeld: isPlateHeld,
    moves,
    plateHandlers,
    pointerEvents,
  } = useSwipeAway({
    edge,
    opacity,
    onSwipeAway: pickSwipeAnswer(),
    onTap: seat?.onOpen ?? null,
  })
  const isHeld = isPlateHeld || seat?.isSpread == true

  useEffect(function rememberLatestDismiss() {
    onCloseRef.current = onClose
  })

  function moveTo(amount: number) {
    return Animated.parallel([
      Animated.timing(opacity, {
        toValue: amount,
        duration: moveMilliseconds,
        useNativeDriver: canUseNativeDriver(),
      }),
      Animated.timing(presence, {
        toValue: amount,
        duration: moveMilliseconds,
        useNativeDriver: canUseNativeDriver(),
      }),
    ])
  }

  function tellIsGone() {
    onCloseRef.current?.()
  }

  function foldRoom() {
    // In a pile there is no gap that has to close.
    if (seat != null) {
      tellIsGone()
      return
    }

    setFoldingRound(round)
  }

  function findRoute() {
    if (seat == null) {
      return null
    }

    return readRoute({
      button: seat.button,
      toast: roomRef.current,
      toastRadius: design.radiusNotice,
      opening: pickToastOpening(variant),
    })
  }

  // Answers whether it comes out of its button.
  function flyOut(): boolean {
    const route = findRoute()

    if (route == null || flights.flyOut(route) == false) {
      return false
    }

    opacity.setValue(1)
    presence.setValue(1)

    return true
  }

  // Answers whether it runs back into its button.
  function flyBack(): boolean {
    if (undoneRef?.current != true) {
      return false
    }

    const route = findRoute()

    return route != null && flights.flyBack(route)
  }

  function leave() {
    moveTo(0).start(function foldAfterMove({ finished }) {
      if (finished) {
        foldRoom()
      }
    })
  }

  function enter() {
    room.stopAnimation()
    room.setValue(1)

    if (undoneRef != null) {
      undoneRef.current = false
    }

    const isFirstTime = hasArrived.current == false
    const wasShownBefore = memory?.hasArrived == true
    hasArrived.current = true

    if (memory != null) {
      memory.hasArrived = true
    }

    if (isFirstTime && wasShownBefore == false && flyOut()) {
      return
    }

    if (isFirstTime) {
      seat?.onArrive()
    }

    moveTo(1).start()
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: a changed toast that was leaving comes back
  useEffect(
    function moveInOrOut() {
      if (isPlaced == false) {
        return
      }

      if (isLeaving && flyBack()) {
        return
      }

      if (isLeaving) {
        leave()
        return
      }

      enter()
    },
    [isLeaving, isPlaced, round],
  )

  // The toasts beside it close the gap softly instead of jumping.
  // biome-ignore lint/correctness/useExhaustiveDependencies: the room folds once each time the toast leaves
  useEffect(
    function closeTheGap() {
      if (isFolding == false) {
        return
      }

      Animated.timing(room, {
        toValue: 0,
        duration: moveMilliseconds,
        useNativeDriver: false,
      }).start(function tellAfterFold({ finished }) {
        if (finished) {
          tellIsGone()
        }
      })
    },
    [isFolding],
  )

  // biome-ignore lint/correctness/useExhaustiveDependencies: a changed toast gets its whole time again
  useEffect(
    function leaveAfterDuration() {
      if (duration == null || canBeDismissed == false || isLeaving) {
        return
      }

      const millisecondsLeft = memory?.millisecondsLeft ?? duration
      const leaveTimer = startLeaveTimer(millisecondsLeft, dismiss)

      leaveTimerRef.current = leaveTimer

      if (isHeld) {
        leaveTimer.pause()
      }

      return function rememberTimeLeft() {
        const timeLeft = leaveTimer.stop()

        if (memory != null) {
          memory.millisecondsLeft = timeLeft
        }
      }
    },
    [canBeDismissed, duration, isLeaving, round],
  )

  useEffect(
    function waitWhileHeld() {
      if (isHeld) {
        leaveTimerRef.current?.pause()
        return
      }

      leaveTimerRef.current?.resume()
    },
    [isHeld],
  )

  function measurePlate(event: LayoutChangeEvent) {
    const { height } = event.nativeEvent.layout

    setPlateHeight(height)
    seat?.onMeasure(height)
  }

  // The others in a pile have to know at once that it leaves.
  function dismiss() {
    if (seat != null) {
      seat.onDismiss()
      return
    }

    leave()
  }

  function pickDismiss() {
    if (canBeDismissed) {
      return dismiss
    }

    return null
  }

  // The buttons of a covered toast can't be pressed, but its edge that looks out
  // spreads the pile.
  function pickRoomTouches() {
    if (seat == null || seat.isSpread || seat.place?.depth == 0) {
      return 'box-none'
    }

    if (seat.place?.isSeen) {
      return 'box-only'
    }

    return 'none'
  }

  function openWhenCovered() {
    if (seat != null && seat.place?.depth != 0) {
      seat.onOpen?.()
    }
  }

  function pickRoomLook() {
    if (seat == null) {
      return [looks.room, isFolding && foldingLook]
    }

    return [placeLooks.seat, pickEdgeLook(edge), pileLooks.room]
  }

  function pickPlateTouches() {
    if (flight?.way == 'in') {
      return 'none'
    }

    return pointerEvents
  }

  const isDestructive = variant == 'destructive'
  // It flies in the colors of the plate it becomes.
  const plateColors = [looks.plate, isDestructive && looks.destructivePlate]
  const { backgroundColor, borderColor } = StyleSheet.flatten(plateColors) ?? {}
  const flightColors = pickFlightColors({
    buttonColor: seat?.button?.color ?? null,
    toastColor: backgroundColor ?? design.card,
    toastEdge: borderColor ?? design.border,
    design,
  })

  const slide = presence.interpolate({
    inputRange: [0, 1],
    outputRange: [pickSlideStart(edge), 0],
  })

  const foldingLook = {
    height: room.interpolate({
      inputRange: [0, 1],
      outputRange: [0, plateHeight],
    }),
    marginTop: room.interpolate({
      inputRange: [0, 1],
      outputRange: [-design.actionGap, 0],
    }),
  }

  const movingLook = {
    opacity,
    transform: [...moves, { translateY: slide }],
  }

  return (
    <SharedToastContext
      value={{ variant, dismiss: pickDismiss(), flightMoves }}
    >
      <Animated.View
        pointerEvents={pickRoomTouches()}
        ref={roomRef}
        style={pickRoomLook()}
        onTouchEnd={openWhenCovered}
      >
        <Animated.View
          {...plateHandlers}
          accessibilityLiveRegion="polite"
          accessibilityRole="alert"
          pointerEvents={pickPlateTouches()}
          style={[
            looks.plate,
            isDestructive && looks.destructivePlate,
            canBeDismissed && swipePlateLook,
            style,
            // The liquid under the words is the plate until it is at rest.
            flight != null && looks.clearPlate,
            movingLook,
          ]}
          onLayout={measurePlate}
        >
          {flight != null && (
            <>
              <Animated.View
                aria-hidden={true}
                pointerEvents="none"
                style={[looks.shadow, flightMoves?.shadow]}
              />
              <ToastFlight
                colors={flightColors}
                isClipped={isDrop}
                plan={flight.plan}
                progress={flight.progress}
              />
            </>
          )}

          {seat == null && children}

          {seat != null && (
            <Animated.View
              style={[looks.contents, pileLooks.words, flightMoves?.words]}
            >
              {children}
            </Animated.View>
          )}
        </Animated.View>
      </Animated.View>
    </SharedToastContext>
  )
}

// Which kind the toast around a part is.
export function useToastVariant(): ToastVariant {
  return useToastPart().variant
}

// Its sign turns up while the toast comes out of its button.
export function ToastSign({ style, children }: ToastSignProps) {
  const { flightMoves } = useToastPart()

  return (
    <Animated.View aria-hidden style={[style, flightMoves?.signTurn]}>
      <Animated.View
        style={[
          style,
          flightMoves != null && placeLooks.signWindow,
          flightMoves?.signWindow,
        ]}
      >
        <Animated.View style={flightMoves?.signInWindow}>
          {children}
        </Animated.View>
      </Animated.View>
    </Animated.View>
  )
}

// Text gets the look. What the app drew itself is shown as it is.
export function ToastWords({ children, style }: ToastWordsProps) {
  if (typeof children == 'string') {
    return <Text style={style}>{children}</Text>
  }

  return children
}

export function SelectableToastWords({ children, style }: ToastWordsProps) {
  return <ToastWords style={[swipeWordsLook, style]}>{children}</ToastWords>
}

// Without a close button, a press on the words takes the toast away.
export function ToastWordsBox({
  isPressable,
  style,
  onPress,
  children,
}: ToastWordsBoxProps) {
  if (isPressable) {
    return (
      <Pressable accessibilityRole="button" style={style} onPress={onPress}>
        {children}
      </Pressable>
    )
  }

  return <View style={style}>{children}</View>
}

export function ToastProgressTrack({
  portion,
  style,
  fillStyle,
  restStyle,
}: ToastProgressTrackProps) {
  return (
    <View
      accessibilityRole="progressbar"
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={Math.round(portion * 100)}
      style={style}
    >
      <View style={[fillStyle, { flexGrow: portion }]} />
      <View style={[restStyle, { flexGrow: 1 - portion }]} />
    </View>
  )
}

export function ToastCloseButton({
  label,
  style,
  children,
}: ToastCloseButtonProps) {
  const design = useDesign()
  const words = useSharedWords({ close: label })
  const { dismiss } = useToastPart()

  if (dismiss == null) {
    throw new Error('ToastClose needs a Toast with onClose')
  }

  return (
    <Pressable
      accessibilityLabel={words.close}
      accessibilityRole="button"
      hitSlop={(TOUCH_SIDE - design.controlHeightSmall) / 2}
      style={style}
      onPress={dismiss}
    >
      {children}
    </Pressable>
  )
}

export function ToastActionButton({
  style,
  pressedStyle,
  ownStyle,
  onPress,
  children,
}: ToastActionButtonProps) {
  const design = useDesign()

  function pickActionLook({ pressed }: PressableStateCallbackType) {
    return [style, pressed && pressedStyle, ownStyle]
  }

  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={(TOUCH_SIDE - design.controlHeightSmall) / 2}
      style={pickActionLook}
      onPress={onPress}
    >
      {children}
    </Pressable>
  )
}

// Where a toaster stands, and how its toasts lie on top of each other.
const placeLooks = StyleSheet.create({
  unseen: {
    opacity: 0,
  },
  atTop: {
    top: 0,
  },
  atBottom: {
    bottom: 0,
  },
  atStart: {
    alignItems: 'flex-start',
  },
  atCenter: {
    alignItems: 'center',
  },
  atEnd: {
    alignItems: 'flex-end',
  },
  // In a pile every toast has the same place, and moves away from it.
  seat: {
    position: 'absolute',
    start: 0,
    end: 0,
  },
  signWindow: {
    overflow: 'hidden',
  },
})

// Built pages are drawn before anyone called for a toast.
const noToasts: readonly ShownToast[] = []

function readNoToasts() {
  return noToasts
}

function showNothingYet() {
  return false
}

function readEdge(position: ToastPosition): ToastEdge {
  if (position.startsWith('top')) {
    return 'top'
  }

  return 'bottom'
}

function pickSlideStart(edge: ToastEdge): number {
  if (edge == 'top') {
    return -SLIDE_DISTANCE
  }

  return SLIDE_DISTANCE
}

function pickEdgeLook(edge: ToastEdge) {
  if (edge == 'top') {
    return placeLooks.atTop
  }

  return placeLooks.atBottom
}

function pickAlignLook(position: ToastPosition) {
  switch (position) {
    case 'top-left':
    case 'bottom-left':
      return placeLooks.atStart

    case 'top-center':
    case 'bottom-center':
      return placeLooks.atCenter

    case 'top-right':
    case 'bottom-right':
      return placeLooks.atEnd
  }
}

// The way it opens says the same as its color and its sign.
function pickToastOpening(variant: ToastVariant): ToastOpening {
  switch (variant) {
    case 'default':
    case 'quiet':
    case 'accent':
    case 'info':
    case 'success':
    case 'loading':
      return 'even'

    case 'warning':
      return 'uneven'

    case 'error':
    case 'destructive':
      return 'heavy'
  }
}

// It starts in the color of its button. A drop almost as light as the page gets
// a clear line around it, or nobody would see it fly.
function pickFlightColors({
  buttonColor,
  toastColor,
  toastEdge,
  design,
}: FlightLook) {
  const toastColors = {
    toast: String(toastColor),
    toastEdge: String(toastEdge),
  }

  const isPlain =
    buttonColor == null ||
    buttonColor == design.background ||
    buttonColor == design.card

  if (isPlain) {
    return { button: design.card, buttonEdge: design.ring, ...toastColors }
  }

  if (buttonColor == design.secondary || buttonColor == design.accent) {
    return { button: buttonColor, buttonEdge: design.ring, ...toastColors }
  }

  return { button: buttonColor, buttonEdge: buttonColor, ...toastColors }
}

function useToastPart(): SharedToast {
  const sharedPart = useContext(SharedToastContext)

  if (sharedPart == null) {
    throw new Error('Toast parts must sit inside Toast')
  }

  return sharedPart
}
