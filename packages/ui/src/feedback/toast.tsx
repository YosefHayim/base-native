import {
  createContext,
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
import type { PressedButton } from '../buttons/pressed-button'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import type { SharedWords, SomeWords } from '../design/language'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useSelectionMotion } from '../hooks/use-selection-motion'
import { useSharedWords } from '../hooks/use-words'
import { CheckMark } from '../icons/check-mark'
import { CloseMark, InfoMark, WarningMark } from '../icons/marks'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { type LeaveTimer, startLeaveTimer } from './leave-timer'
import { Spinner } from './spinner'
import { ToastFlight } from './toast-flight'
import type { ToastOpening } from './toast-flight-plan'
import {
  findFrontToast,
  type PilePlace,
  placeToasts,
  readSpreadHeight,
} from './toast-pile-places'
import { pickToastPlace } from './toast-place'
import { readRoute } from './toast-route'
import {
  pickStayMilliseconds,
  type ShownToast,
  type ToastMemory,
  type ToastVariant,
  toast,
  toastShelf,
} from './toast-shelf'
import {
  MovedToaster,
  useDialogPlaces,
  useToastFloor,
  useToastWindow,
} from './toast-window'
import { usePilePlace } from './use-pile-place'
import { usePileSpread } from './use-pile-spread'
import {
  swipePlateLook,
  swipeWordsLook,
  type ToastEdge,
  useSwipeAway,
} from './use-swipe-away'
import { type FlightMoves, useToastFlight } from './use-toast-flight'

export { type ToastVariant, toast } from './toast-shelf'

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

interface ToastViewportProps extends ToastPlaceProps {
  children: ReactNode
}

interface ToasterProps extends ToastPlaceProps {
  duration?: number
  showCloseButton?: boolean
  words?: SomeWords<Pick<SharedWords, 'close'>>
  toasterId?: string
  entrance?: EntrancePreset
}

interface ToastProps {
  children: ReactNode
  variant?: ToastVariant
  duration?: number | null | undefined
  progressPortion?: number | null | undefined
  progressLabel?: string | null | undefined
  onClose?: () => void
  style?: StyleProp<ViewStyle>
}

interface ToastPlateProps extends ToastProps {
  round: number
  isLeaving: boolean
  // Left out for a toast that an app draws itself.
  memory?: ToastMemory
  seat?: LiquidSeat | null
  // The person took it back, so it runs back into its button.
  undoneRef?: RefObject<boolean>
}

interface ToastProgressProps {
  label: string | null
  portion: number
}

interface ToastWordsProps {
  children?: ReactNode
  style?: StyleProp<TextStyle>
}

interface ToastCloseProps {
  label?: string
  style?: StyleProp<ViewStyle>
}

interface ToastActionProps {
  children: ReactNode
  onPress: () => void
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

interface ToastCardProps {
  // Null where every toast has a room of its own, one below the other.
  pileSeat: PileSeat | null
  shownToast: ShownToast
  usualDuration: number
  showCloseButton: boolean
  closeLabel: string
}

interface SharedToast {
  variant: ToastVariant
  // Null when the toast has nobody to tell that it was closed.
  dismiss: (() => void) | null
  // How its sign and its words move while it comes out of its button.
  flightMoves: FlightMoves | null
}

interface FlightLook {
  buttonColor: string | null
  isDestructive: boolean
  design: Design
}

// One in the app is enough. It shows what toast() is called with, from anywhere.
export function Toaster(toaster: ToasterProps) {
  const { toastWindow, isVisiting } = useToastWindow()

  if (toastWindow == null) {
    return <PlacedToaster {...toaster} />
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
  position = 'bottom-center',
  duration = USUAL_STAY_MILLISECONDS,
  showCloseButton = true,
  words: passedWords,
  topInset = 0,
  bottomInset = 0,
  toasterId,
  style,
  entrance,
}: ToasterProps) {
  const styles = useStyles(createStyles)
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
  let toastsReach = 0

  if (isNewest && ownToasts.length > 0 && readEdge(position) == 'bottom') {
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
    const wantedEdge = readEdge(position)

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
  const alignLook = pickAlignLook(position, styles)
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
        style={[
          styles.viewport,
          alignLook,
          pickEdgeLook(edge, styles),
          look,
          style,
        ]}
      >
        <View
          {...pileHandlers}
          pointerEvents="box-none"
          ref={pileNode}
          style={[
            styles.room,
            { height: pileHeight },
            isWaitingForSize && styles.unseen,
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
                <ToastCard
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
      style={[styles.viewport, pickEdgeLook(edge, styles), look, style]}
    >
      <View
        pointerEvents="box-none"
        style={[styles.toasts, alignLook, isWaitingForSize && styles.unseen]}
        onLayout={measureToasts}
      >
        <SharedEdge value={edge}>
          {ownToasts.map(function showToastCard(shownToast) {
            return (
              <ToastCard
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

function ToastCard({
  pileSeat,
  shownToast,
  usualDuration,
  showCloseButton,
  closeLabel,
}: ToastCardProps) {
  const styles = useStyles(createStyles)
  const { id, title, variant, description, picture, actionLabel } = shownToast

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

  const words = (
    <>
      <ToastTitle>{title}</ToastTitle>
      <ToastDescription>{description}</ToastDescription>
    </>
  )

  return (
    <ToastPlate
      duration={duration}
      isLeaving={shownToast.isLeaving}
      memory={shownToast.memory}
      progressLabel={shownToast.progressLabel}
      progressPortion={shownToast.progressPortion}
      round={shownToast.round}
      seat={takeSeat()}
      undoneRef={undoneRef}
      variant={variant}
      onClose={removeToast}
    >
      <View style={styles.row}>
        {picture != null && <View style={styles.beside}>{picture}</View>}

        {picture == null && variant != 'default' && (
          <View style={styles.beside}>
            <ToastIcon />
          </View>
        )}

        <View style={styles.wordsAndAction}>
          {showCloseButton && <View style={styles.words}>{words}</View>}

          {showCloseButton == false && (
            <Pressable
              accessibilityRole="button"
              style={styles.words}
              onPress={pressWords}
            >
              {words}
            </Pressable>
          )}

          {actionLabel != null && (
            <ToastAction onPress={runAction}>{actionLabel}</ToastAction>
          )}
        </View>

        {showCloseButton && (
          <ToastClose label={closeLabel} style={styles.closeInRow} />
        )}
      </View>
    </ToastPlate>
  )
}

// A place on the screen for toasts that an app draws itself.
export function ToastViewport({
  children,
  position = 'bottom-center',
  topInset = 0,
  bottomInset = 0,
  style,
}: ToastViewportProps) {
  const styles = useStyles(createStyles)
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
        styles.viewport,
        styles.toasts,
        pickEdgeLook(edge, styles),
        pickAlignLook(position, styles),
        insetLook,
        style,
      ]}
    >
      <SharedEdge value={edge}>{children}</SharedEdge>
    </View>
  )
}

export function Toast({ onClose, style, ...plate }: ToastProps) {
  const styles = useStyles(createStyles)

  if (onClose == null) {
    return <ToastPlate {...plate} isLeaving={false} round={0} style={style} />
  }

  return (
    <ToastPlate
      {...plate}
      isLeaving={false}
      round={0}
      style={[styles.roomForClose, style]}
      onClose={onClose}
    />
  )
}

function ToastPlate({
  children,
  variant = 'default',
  duration = null,
  progressPortion = null,
  progressLabel = null,
  onClose,
  round,
  isLeaving,
  memory,
  seat = null,
  undoneRef,
  style,
}: ToastPlateProps) {
  const styles = useStyles(createStyles)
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
      return [styles.room, isFolding && foldingLook]
    }

    return [styles.seat, pickEdgeLook(edge, styles), pileLooks.room]
  }

  function pickPlateTouches() {
    if (flight?.way == 'in') {
      return 'none'
    }

    return pointerEvents
  }

  const isDestructive = variant == 'destructive'
  const flightColors = pickFlightColors({
    buttonColor: seat?.button?.color ?? null,
    isDestructive,
    design,
  })
  const contents = (
    <>
      {children}

      {progressPortion != null && (
        <ToastProgress label={progressLabel} portion={progressPortion} />
      )}
    </>
  )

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
            styles.plate,
            isDestructive && styles.destructivePlate,
            canBeDismissed && swipePlateLook,
            style,
            // The liquid under the words is the plate until it is at rest.
            flight != null && styles.clearPlate,
            movingLook,
          ]}
          onLayout={measurePlate}
        >
          {flight != null && (
            <>
              <Animated.View
                aria-hidden={true}
                pointerEvents="none"
                style={[styles.shadow, flightMoves?.shadow]}
              />
              <ToastFlight
                colors={flightColors}
                isClipped={isDrop}
                plan={flight.plan}
                progress={flight.progress}
              />
            </>
          )}

          {seat == null && contents}

          {seat != null && (
            <Animated.View
              style={[styles.contents, pileLooks.words, flightMoves?.words]}
            >
              {contents}
            </Animated.View>
          )}
        </Animated.View>
      </Animated.View>
    </SharedToastContext>
  )
}

function ToastProgress({ label, portion }: ToastProgressProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.progress}>
      <View
        accessibilityRole="progressbar"
        aria-valuemax={100}
        aria-valuemin={0}
        aria-valuenow={Math.round(portion * 100)}
        style={styles.progressTrack}
      >
        <View style={[styles.progressFill, { flexGrow: portion }]} />
        <View style={[styles.progressRest, { flexGrow: 1 - portion }]} />
      </View>

      <ToastDescription>{label}</ToastDescription>
    </View>
  )
}

export function ToastIcon() {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const { variant, flightMoves } = useToastPart()

  return (
    <Animated.View aria-hidden style={[styles.iconSlot, flightMoves?.signTurn]}>
      <Animated.View
        style={[
          styles.iconSlot,
          flightMoves != null && styles.signWindow,
          flightMoves?.signWindow,
        ]}
      >
        <Animated.View style={flightMoves?.signInWindow}>
          {pickToastIcon(variant, design)}
        </Animated.View>
      </Animated.View>
    </Animated.View>
  )
}

export function ToastTitle({ children, style }: ToastWordsProps) {
  const styles = useStyles(createStyles)
  const { variant } = useToastPart()

  return (
    <ToastWords
      style={[
        styles.title,
        pickToastTitleLook(variant, styles),
        swipeWordsLook,
        style,
      ]}
    >
      {children}
    </ToastWords>
  )
}

export function ToastDescription({ children, style }: ToastWordsProps) {
  const styles = useStyles(createStyles)
  const { variant } = useToastPart()

  if (children == null) {
    return null
  }

  return (
    <ToastWords
      style={[
        styles.description,
        variant == 'destructive' && styles.wordsOnRed,
        swipeWordsLook,
        style,
      ]}
    >
      {children}
    </ToastWords>
  )
}

function ToastWords({ children, style }: ToastWordsProps) {
  if (typeof children == 'string') {
    return <Text style={style}>{children}</Text>
  }

  return children
}

export function ToastClose({ label, style }: ToastCloseProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const words = useSharedWords({ close: label })
  const { dismiss, variant } = useToastPart()

  if (dismiss == null) {
    throw new Error('ToastClose needs a Toast with onClose')
  }

  let crossColor = design.mutedForeground

  if (variant == 'destructive') {
    crossColor = design.destructiveForeground
  }

  return (
    <Pressable
      accessibilityLabel={words.close}
      accessibilityRole="button"
      hitSlop={(TOUCH_SIDE - design.controlHeightSmall) / 2}
      style={[styles.closeButton, { outlineColor: crossColor }, style]}
      onPress={dismiss}
    >
      <CloseMark color={crossColor} />
    </Pressable>
  )
}

export function ToastAction({ children, onPress, style }: ToastActionProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const { variant } = useToastPart()

  function pickActionLook({ pressed }: PressableStateCallbackType) {
    return [
      styles.action,
      variant == 'destructive' && styles.actionOnRed,
      pressed && styles.actionPressed,
      style,
    ]
  }

  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={(TOUCH_SIDE - design.controlHeightSmall) / 2}
      style={pickActionLook}
      onPress={onPress}
    >
      <ToastWords style={styles.actionLabel}>{children}</ToastWords>
    </Pressable>
  )
}

const USUAL_STAY_MILLISECONDS = 4000
const MOVE_MILLISECONDS = 160
const SLIDE_DISTANCE = 12
const TOUCH_SIDE = 44
const TOAST_MAX_WIDTH = 420
const TOAST_LINE_HEIGHT = 20
const SMALLEST_WORDS_WIDTH = 120
const PROGRESS_HEIGHT = 6

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    viewport: {
      position: 'absolute',
      zIndex: 1,
      start: 0,
      end: 0,
      paddingHorizontal: design.dialogGap,
    },
    toasts: {
      gap: design.actionGap,
    },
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
    room: {
      width: '100%',
      maxWidth: TOAST_MAX_WIDTH,
    },
    plate: {
      alignSelf: 'center',
      width: '100%',
      gap: design.actionGap,
      paddingHorizontal: design.buttonPaddingHorizontal,
      paddingVertical: design.buttonPaddingSmall,
      borderWidth: 1,
      borderRadius: design.radiusNotice,
      borderCurve: 'continuous',
      borderColor: design.border,
      backgroundColor: design.card,
      boxShadow: design.panelShadow,
    },
    destructivePlate: {
      borderColor: design.destructive,
      backgroundColor: design.destructive,
    },
    clearPlate: {
      borderColor: design.transparent,
      backgroundColor: design.transparent,
      boxShadow: 'none',
    },
    // In a pile every toast has the same place, and moves away from it.
    seat: {
      position: 'absolute',
      start: 0,
      end: 0,
    },
    contents: {
      gap: design.actionGap,
    },
    shadow: {
      position: 'absolute',
      top: -1,
      bottom: -1,
      start: -1,
      end: -1,
      borderRadius: design.radiusNotice,
      borderCurve: 'continuous',
      boxShadow: design.panelShadow,
    },
    signWindow: {
      overflow: 'hidden',
    },
    roomForClose: {
      paddingEnd:
        design.controlHeightSmall + design.captionGap + design.actionGap,
    },
    // The buttons are taller than one line of words, but they must not make the
    // toast taller.
    row: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: design.actionGap,
      marginVertical: (TOAST_LINE_HEIGHT - design.controlHeightSmall) / 2,
    },
    // On a narrow screen the action goes below the words instead of squeezing
    // them.
    wordsAndAction: {
      flex: 1,
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'flex-start',
      columnGap: design.dialogGap,
    },
    words: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: SMALLEST_WORDS_WIDTH,
      gap: 2,
      paddingVertical: (design.controlHeightSmall - TOAST_LINE_HEIGHT) / 2,
    },
    beside: {
      paddingVertical: (design.controlHeightSmall - TOAST_LINE_HEIGHT) / 2,
    },
    iconSlot: {
      width: TOAST_LINE_HEIGHT,
      height: TOAST_LINE_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
      lineHeight: TOAST_LINE_HEIGHT,
    },
    mutedTitle: {
      color: design.mutedForeground,
    },
    brandTitle: {
      color: design.primaryInk,
    },
    errorTitle: {
      color: design.destructiveInk,
    },
    wordsOnRed: {
      color: design.destructiveForeground,
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: TOAST_LINE_HEIGHT,
    },
    progress: {
      gap: design.captionGap,
    },
    progressTrack: {
      flexDirection: 'row',
      height: PROGRESS_HEIGHT,
      overflow: 'hidden',
      borderRadius: PROGRESS_HEIGHT / 2,
      backgroundColor: design.secondary,
    },
    progressFill: {
      flexBasis: 0,
      backgroundColor: design.primary,
    },
    progressRest: {
      flexBasis: 0,
    },
    closeButton: {
      position: 'absolute',
      top: design.captionGap,
      end: design.captionGap,
      width: design.controlHeightSmall,
      height: design.controlHeightSmall,
      alignItems: 'center',
      justifyContent: 'center',
    },
    closeInRow: {
      position: 'relative',
      top: 0,
      end: 0,
      marginEnd: -design.actionGap,
    },
    action: {
      alignSelf: 'flex-start',
      justifyContent: 'center',
      minHeight: design.controlHeightSmall,
      paddingHorizontal: design.buttonPaddingSmall,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      backgroundColor: design.card,
    },
    actionOnRed: {
      outlineColor: design.destructiveForeground,
    },
    actionPressed: {
      backgroundColor: design.secondary,
    },
    actionLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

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

function pickEdgeLook(edge: ToastEdge, styles: Styles) {
  if (edge == 'top') {
    return styles.atTop
  }

  return styles.atBottom
}

function pickAlignLook(position: ToastPosition, styles: Styles) {
  switch (position) {
    case 'top-left':
    case 'bottom-left':
      return styles.atStart

    case 'top-center':
    case 'bottom-center':
      return styles.atCenter

    case 'top-right':
    case 'bottom-right':
      return styles.atEnd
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
function pickFlightColors({ buttonColor, isDestructive, design }: FlightLook) {
  let toastColor = design.card
  let toastEdge = design.border

  if (isDestructive) {
    toastColor = design.destructive
    toastEdge = design.destructive
  }

  const isPlain =
    buttonColor == null ||
    buttonColor == design.background ||
    buttonColor == design.card

  if (isPlain) {
    return {
      button: design.card,
      buttonEdge: design.ring,
      toast: toastColor,
      toastEdge,
    }
  }

  if (buttonColor == design.secondary || buttonColor == design.accent) {
    return {
      button: buttonColor,
      buttonEdge: design.ring,
      toast: toastColor,
      toastEdge,
    }
  }

  return {
    button: buttonColor,
    buttonEdge: buttonColor,
    toast: toastColor,
    toastEdge,
  }
}

function pickToastTitleLook(variant: ToastVariant, styles: Styles) {
  switch (variant) {
    case 'default':
    case 'info':
    case 'warning':
    case 'loading':
      return null

    case 'quiet':
      return styles.mutedTitle

    case 'accent':
    case 'success':
      return styles.brandTitle

    case 'error':
      return styles.errorTitle

    case 'destructive':
      return styles.wordsOnRed
  }
}

function pickToastIcon(variant: ToastVariant, design: Design): ReactNode {
  switch (variant) {
    case 'default':
    case 'info':
      return <InfoMark color={design.foreground} />

    case 'quiet':
      return <InfoMark color={design.mutedForeground} />

    case 'accent':
      return <InfoMark color={design.primaryInk} />

    case 'success':
      return <CheckMark color={design.primaryInk} />

    case 'warning':
      return <WarningMark color={design.foreground} />

    case 'error':
      return <WarningMark color={design.destructiveInk} />

    case 'destructive':
      return <WarningMark color={design.destructiveForeground} />

    case 'loading':
      return <Spinner entrance="none" />
  }
}

function useToastPart(): SharedToast {
  const sharedPart = useContext(SharedToastContext)

  if (sharedPart == null) {
    throw new Error('Toast parts must sit inside Toast')
  }

  return sharedPart
}

const SharedToastContext = createContext<SharedToast | null>(null)
const SharedEdge = createContext<ToastEdge>('bottom')

prepareStyles(createStyles)
