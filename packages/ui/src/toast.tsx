import {
  createContext,
  type ReactNode,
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
  type ViewStyle,
} from 'react-native'
import { CheckMark } from './check-mark'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import { type LeaveTimer, startLeaveTimer } from './leave-timer'
import { CloseMark, InfoMark, WarningMark } from './marks'
import { canUseNativeDriver } from './native-driver'
import { Spinner } from './spinner'
import { Text } from './text'
import { pickToastPlace } from './toast-place'
import {
  pickStayMilliseconds,
  type ShownToast,
  type ToastVariant,
  toast,
  toastShelf,
} from './toast-shelf'
import {
  MovedToaster,
  useDialogPlaces,
  useIsInsideDialogCard,
  useToastFloorHeight,
} from './toast-window'
import { useTimeScale } from './use-reduced-motion'
import {
  swipePlateLook,
  swipeWordsLook,
  type ToastEdge,
  useSwipeAway,
} from './use-swipe-away'
import { useSharedWords } from './use-words'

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
  closeLabel?: string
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

interface ToastCardProps {
  shownToast: ShownToast
  usualDuration: number
  showCloseButton: boolean
  closeLabel: string
}

interface SharedToast {
  variant: ToastVariant
  // Null when the toast has nobody to tell that it was closed.
  dismiss: (() => void) | null
}

// One in the app is enough. It shows what toast() is called with, from anywhere.
export function Toaster(toaster: ToasterProps) {
  const isInsideDialogCard = useIsInsideDialogCard()

  if (isInsideDialogCard) {
    return (
      <MovedToaster>
        <PlacedToaster {...toaster} />
      </MovedToaster>
    )
  }

  return <PlacedToaster {...toaster} />
}

function PlacedToaster({
  position = 'bottom-center',
  duration = USUAL_STAY_MILLISECONDS,
  showCloseButton = true,
  closeLabel,
  topInset = 0,
  bottomInset = 0,
  toasterId,
  style,
  entrance,
}: ToasterProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const words = useSharedWords({ close: closeLabel })
  const key = useId()
  const shownToasts = useShownToasts()
  const dialog = useDialogPlaces()
  const floorHeight = useToastFloorHeight()
  const [toastsHeight, setToastsHeight] = useState(0)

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

  if (isNewest == false) {
    return null
  }

  const ownToasts = shownToasts.filter(function isOwn(shownToast) {
    return shownToast.toasterId == toasterId
  })

  function measureToasts(event: LayoutChangeEvent) {
    setToastsHeight(event.nativeEvent.layout.height)
  }

  function pickPlace() {
    const wantedEdge = readEdge(position)

    if (dialog == null) {
      return {
        edge: wantedEdge,
        look: {
          paddingTop: design.dialogGap + topInset,
          paddingBottom: design.dialogGap + Math.max(bottomInset, floorHeight),
        },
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
  const alignLook = pickAlignLook(position, looks)
  // Where they fit is only known once they are drawn.
  const isWaitingForSize = dialog != null && toastsHeight == 0

  return (
    <Entrance
      pointerEvents="box-none"
      preset={entrance}
      style={[looks.viewport, pickEdgeLook(edge, looks), look, style]}
    >
      <View
        pointerEvents="box-none"
        style={[looks.toasts, alignLook, isWaitingForSize && looks.unseen]}
        onLayout={measureToasts}
      >
        <sharedEdge.Provider value={edge}>
          {ownToasts.map(function showToastCard(shownToast) {
            return (
              <ToastCard
                closeLabel={words.close}
                key={shownToast.id}
                shownToast={shownToast}
                showCloseButton={showCloseButton}
                usualDuration={duration}
              />
            )
          })}
        </sharedEdge.Provider>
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
  shownToast,
  usualDuration,
  showCloseButton,
  closeLabel,
}: ToastCardProps) {
  const looks = useLooks(describeLooks)
  const { id, title, variant, description, picture, actionLabel } = shownToast

  const duration = pickStayMilliseconds({
    variant,
    duration: shownToast.duration,
    usualDuration,
  })

  // An iPhone says nothing by itself when an alert appears.
  useEffect(
    function sayToastOnIphone() {
      if (Platform.OS == 'ios') {
        AccessibilityInfo.announceForAccessibility(
          `${title}. ${description ?? ''}`,
        )
      }
    },
    [description, title],
  )

  function removeToast() {
    toastShelf.removeToast(id)
  }

  function dismissToast() {
    toast.dismiss(id)
  }

  // Dismissed first, so an action can show the same toast again.
  function runAction() {
    toast.dismiss(id)
    shownToast.onActionPress?.()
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
      progressLabel={shownToast.progressLabel}
      progressPortion={shownToast.progressPortion}
      round={shownToast.round}
      variant={variant}
      onClose={removeToast}
    >
      <View style={looks.row}>
        {picture != null && <View style={looks.beside}>{picture}</View>}

        {picture == null && variant != 'default' && (
          <View style={looks.beside}>
            <ToastIcon />
          </View>
        )}

        <View style={looks.wordsAndAction}>
          {showCloseButton && <View style={looks.words}>{words}</View>}

          {showCloseButton == false && (
            <Pressable
              accessibilityRole="button"
              style={looks.words}
              onPress={dismissToast}
            >
              {words}
            </Pressable>
          )}

          {actionLabel != null && (
            <ToastAction onPress={runAction}>{actionLabel}</ToastAction>
          )}
        </View>

        {showCloseButton && (
          <ToastClose label={closeLabel} style={looks.closeInRow} />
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
  const looks = useLooks(describeLooks)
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
        pickEdgeLook(edge, looks),
        pickAlignLook(position, looks),
        insetLook,
        style,
      ]}
    >
      <sharedEdge.Provider value={edge}>{children}</sharedEdge.Provider>
    </View>
  )
}

export function Toast({ onClose, style, ...plate }: ToastProps) {
  const looks = useLooks(describeLooks)

  if (onClose == null) {
    return <ToastPlate {...plate} isLeaving={false} round={0} style={style} />
  }

  return (
    <ToastPlate
      {...plate}
      isLeaving={false}
      round={0}
      style={[looks.roomForClose, style]}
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
  style,
}: ToastPlateProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const timeScale = useTimeScale()
  const edge = useContext(sharedEdge)

  const [opacity] = useState(createHiddenAmount)
  const [presence] = useState(createHiddenAmount)
  const [room] = useState(createFullAmount)
  const [plateHeight, setPlateHeight] = useState(0)
  // A toast that changes starts a new round, so it takes its room again.
  const [foldingRound, setFoldingRound] = useState<number | null>(null)
  const isFolding = foldingRound == round
  const leaveTimerRef = useRef<LeaveTimer | null>(null)
  const onCloseRef = useRef(onClose)

  const canBeDismissed = onClose != null
  const moveMilliseconds = MOVE_MILLISECONDS * timeScale

  function pickSwipeAnswer() {
    if (canBeDismissed) {
      return foldRoom
    }

    return null
  }

  const { isHeld, moves, plateHandlers, pointerEvents } = useSwipeAway({
    edge,
    opacity,
    onSwipeAway: pickSwipeAnswer(),
  })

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

  function foldRoom() {
    setFoldingRound(round)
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
    moveTo(1).start()
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: a changed toast that was leaving comes back
  useEffect(
    function moveInOrOut() {
      if (isLeaving) {
        leave()
        return
      }

      enter()
    },
    [isLeaving, round],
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
      }).start(function tellIsGone({ finished }) {
        if (finished) {
          onCloseRef.current?.()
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

      const leaveTimer = startLeaveTimer(duration, leave)

      leaveTimerRef.current = leaveTimer

      if (isHeld) {
        leaveTimer.pause()
      }

      return leaveTimer.stop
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
    setPlateHeight(event.nativeEvent.layout.height)
  }

  function pickDismiss() {
    if (canBeDismissed) {
      return leave
    }

    return null
  }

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
    <sharedToast.Provider value={{ variant, dismiss: pickDismiss() }}>
      <Animated.View
        pointerEvents="box-none"
        style={[looks.room, isFolding && foldingLook]}
      >
        <Animated.View
          {...plateHandlers}
          accessibilityLiveRegion="polite"
          accessibilityRole="alert"
          pointerEvents={pointerEvents}
          style={[
            looks.plate,
            variant == 'destructive' && looks.destructivePlate,
            canBeDismissed && swipePlateLook,
            style,
            movingLook,
          ]}
          onLayout={measurePlate}
        >
          {children}

          {progressPortion != null && (
            <ToastProgress label={progressLabel} portion={progressPortion} />
          )}
        </Animated.View>
      </Animated.View>
    </sharedToast.Provider>
  )
}

function ToastProgress({ label, portion }: ToastProgressProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.progress}>
      <View
        accessibilityRole="progressbar"
        aria-valuemax={100}
        aria-valuemin={0}
        aria-valuenow={Math.round(portion * 100)}
        style={looks.progressTrack}
      >
        <View style={[looks.progressFill, { flexGrow: portion }]} />
        <View style={[looks.progressRest, { flexGrow: 1 - portion }]} />
      </View>

      <ToastDescription>{label}</ToastDescription>
    </View>
  )
}

export function ToastIcon() {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const { variant } = useToastPart()

  return (
    <View aria-hidden style={looks.iconSlot}>
      {pickToastIcon(variant, design)}
    </View>
  )
}

export function ToastTitle({ children, style }: ToastWordsProps) {
  const looks = useLooks(describeLooks)
  const { variant } = useToastPart()

  return (
    <ToastWords
      style={[
        looks.title,
        pickToastTitleLook(variant, looks),
        swipeWordsLook,
        style,
      ]}
    >
      {children}
    </ToastWords>
  )
}

export function ToastDescription({ children, style }: ToastWordsProps) {
  const looks = useLooks(describeLooks)
  const { variant } = useToastPart()

  if (children == null) {
    return null
  }

  return (
    <ToastWords
      style={[
        looks.description,
        variant == 'destructive' && looks.wordsOnRed,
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
  const looks = useLooks(describeLooks)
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
      style={[looks.closeButton, style]}
      onPress={dismiss}
    >
      <CloseMark color={crossColor} />
    </Pressable>
  )
}

export function ToastAction({ children, onPress, style }: ToastActionProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()

  function pickActionLook({ pressed }: PressableStateCallbackType) {
    return [looks.action, pressed && looks.actionPressed, style]
  }

  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={(TOUCH_SIDE - design.controlHeightSmall) / 2}
      style={pickActionLook}
      onPress={onPress}
    >
      <ToastWords style={looks.actionLabel}>{children}</ToastWords>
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

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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
      color: design.destructive,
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
    actionPressed: {
      backgroundColor: design.secondary,
    },
    actionLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function createHiddenAmount() {
  return new Animated.Value(0)
}

function createFullAmount() {
  return new Animated.Value(1)
}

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

function pickEdgeLook(edge: ToastEdge, looks: Looks) {
  if (edge == 'top') {
    return looks.atTop
  }

  return looks.atBottom
}

function pickAlignLook(position: ToastPosition, looks: Looks) {
  switch (position) {
    case 'top-left':
    case 'bottom-left':
      return looks.atStart

    case 'top-center':
    case 'bottom-center':
      return looks.atCenter

    case 'top-right':
    case 'bottom-right':
      return looks.atEnd
  }
}

function pickToastTitleLook(variant: ToastVariant, looks: Looks) {
  switch (variant) {
    case 'default':
    case 'info':
    case 'warning':
    case 'loading':
      return null

    case 'quiet':
      return looks.mutedTitle

    case 'accent':
    case 'success':
      return looks.brandTitle

    case 'error':
      return looks.errorTitle

    case 'destructive':
      return looks.wordsOnRed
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
      return <WarningMark color={design.destructive} />

    case 'destructive':
      return <WarningMark color={design.destructiveForeground} />

    case 'loading':
      return <Spinner entrance="none" />
  }
}

function useToastPart(): SharedToast {
  const sharedPart = useContext(sharedToast)

  if (sharedPart == null) {
    throw new Error('Toast parts must sit inside Toast')
  }

  return sharedPart
}

const sharedToast = createContext<SharedToast | null>(null)
const sharedEdge = createContext<ToastEdge>('bottom')

prepareLooks(describeLooks)
