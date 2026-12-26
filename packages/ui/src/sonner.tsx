import {
  type ReactNode,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import {
  Animated,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import { CheckMark } from './check-mark'
import { Entrance, type EntrancePreset } from './entrance'
import { type LeaveTimer, startLeaveTimer } from './leave-timer'
import { CloseMark, EllipsisMark, InfoMark, WarningMark } from './marks'
import { canUseNativeDriver } from './native-driver'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'
import {
  swipePlateLook,
  swipeWordsLook,
  type ToastEdge,
  useSwipeAway,
} from './use-swipe-away'

export type ToastPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right'

type ToastKind =
  'plain' | 'success' | 'info' | 'warning' | 'error' | 'loading' | 'destructive'

interface ToastNote {
  description?: string
  actionLabel?: string
  onActionPress?: () => void
}

interface ShownToast {
  id: string
  message: string
  kind: ToastKind
  description: string | null
  actionLabel: string | null
  onActionPress: (() => void) | null
  // Kept with the toast, because two toasters can show the same one.
  isHeld: boolean
}

interface ToastCaller {
  (message: string, note?: ToastNote): string
  success(message: string, note?: ToastNote): string
  info(message: string, note?: ToastNote): string
  warning(message: string, note?: ToastNote): string
  error(message: string, note?: ToastNote): string
  loading(message: string, note?: ToastNote): string
  destructive(message: string, note?: ToastNote): string
  dismiss(id?: string): void
}

interface ToasterProps {
  position?: ToastPosition
  duration?: number
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

type ToastListener = () => void

type ToasterCorner =
  | Looks['topLeft']
  | Looks['topCenter']
  | Looks['topRight']
  | Looks['bottomLeft']
  | Looks['bottomCenter']
  | Looks['bottomRight']

type ToastTextLook =
  Looks['message'] | Looks['errorText'] | Looks['destructiveText']

interface ToastFace {
  icon: ReactNode
  text: ToastTextLook
}

interface ToastDetailProps {
  description: string | null
  textLook: ReturnType<typeof readDetailLook>
}

interface ToastMarkProps {
  icon: ReactNode
}

interface SonnerActionProps {
  label: string | null
  onActionPress: (() => void) | null
}

interface ToastPlateProps {
  duration: number
  edge: ToastEdge
  shownToast: ShownToast
}

function ToastDetail({ description, textLook }: ToastDetailProps) {
  const isDetailMissing = description == null

  if (isDetailMissing) {
    return null
  }

  return <Text style={[textLook, swipeWordsLook]}>{description}</Text>
}

function ToastMark({ icon }: ToastMarkProps) {
  const looks = useLooks(describeLooks)

  if (icon == null) {
    return null
  }

  return <View style={looks.iconSlot}>{icon}</View>
}

function SonnerAction({ label, onActionPress }: SonnerActionProps) {
  const looks = useLooks(describeLooks)
  const isLabelMissing = label == null

  if (isLabelMissing) {
    return null
  }

  function handleActionPress() {
    const isPressMissing = onActionPress == null

    if (isPressMissing) {
      return
    }

    onActionPress()
  }

  function readActionLook({ pressed }: PressableStateCallbackType) {
    if (pressed) {
      return [looks.actionButton, looks.actionPressed]
    }

    return looks.actionButton
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={handleActionPress}
      style={readActionLook}
    >
      <Text style={looks.actionLabel}>{label}</Text>
    </Pressable>
  )
}

function ToastPlate({ duration, edge, shownToast }: ToastPlateProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const isMotionReduced = useReducedMotion()
  const [opacity] = useState(createHiddenOpacity)
  const [slide] = useState(createEntranceSlide)
  const leaveTimerRef = useRef<LeaveTimer | null>(null)

  function dismissThisToast() {
    dismissToast(shownToast.id)
  }

  const { isHeld, moves, plateHandlers, pointerEvents } = useSwipeAway({
    edge,
    opacity,
    onSwipeAway: dismissThisToast,
  })

  useEffect(
    function fadeCardIn() {
      playEntrance(opacity, slide, isMotionReduced)
    },
    [isMotionReduced, opacity, slide],
  )

  useEffect(
    function leaveAfterDuration() {
      function leaveThisToast() {
        dismissToast(shownToast.id)
      }

      const leaveTimer = startLeaveTimer(duration, leaveThisToast)

      leaveTimerRef.current = leaveTimer

      return leaveTimer.stop
    },
    [duration, shownToast.id],
  )

  useEffect(
    function shareIsHeld() {
      holdToast(shownToast.id, isHeld)

      return function letGo() {
        holdToast(shownToast.id, false)
      }
    },
    [isHeld, shownToast.id],
  )

  useEffect(
    function waitWhileHeld() {
      if (shownToast.isHeld) {
        leaveTimerRef.current?.pause()
        return
      }

      leaveTimerRef.current?.resume()
    },
    [shownToast.isHeld],
  )

  const toastFace = pickToastFace(shownToast.kind, looks, theme)
  const plateLook = readToastPlate(shownToast.kind, looks)
  const detailLook = readDetailLook(shownToast.kind, looks)
  const entranceLook = {
    opacity,
    transform: [...moves, { translateY: slide }],
  }

  return (
    <Animated.View
      {...plateHandlers}
      pointerEvents={pointerEvents}
      style={[entranceLook, swipePlateLook]}
    >
      <View style={plateLook}>
        <Pressable
          accessibilityRole="alert"
          onPress={dismissThisToast}
          style={looks.messagePress}
        >
          <ToastMark icon={toastFace.icon} />

          <View style={looks.lines}>
            <Text style={[toastFace.text, swipeWordsLook]}>
              {shownToast.message}
            </Text>
            <ToastDetail
              description={shownToast.description}
              textLook={detailLook}
            />
          </View>
        </Pressable>

        <SonnerAction
          label={shownToast.actionLabel}
          onActionPress={shownToast.onActionPress}
        />
      </View>
    </Animated.View>
  )
}

export function Toaster({
  position = 'bottom-right',
  duration = defaultToastDuration,
  style,
  entrance = 'rise',
}: ToasterProps) {
  const looks = useLooks(describeLooks)
  const shownToasts = useSyncExternalStore(
    subscribeToasts,
    readToastList,
    readToastList,
  )

  const chosenCorner = pickToasterCorner(position, looks)
  const edge = readToastEdge(position)
  const toasterLook = [looks.stack, chosenCorner, style]

  function showToastPlate(shownToast: ShownToast) {
    return (
      <ToastPlate
        duration={duration}
        edge={edge}
        key={shownToast.id}
        shownToast={shownToast}
      />
    )
  }

  return (
    <Entrance pointerEvents="box-none" preset={entrance} style={toasterLook}>
      {shownToasts.map(showToastPlate)}
    </Entrance>
  )
}

const toastBorderWidth = 1
const toasterLayer = 1
const toastLineHeight = 20
const toastMinWidth = 272

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    stack: {
      position: 'absolute',
      zIndex: toasterLayer,
      gap: theme.actionGap,
    },
    topLeft: {
      top: theme.dialogPadding,
      left: theme.dialogPadding,
      alignItems: 'flex-start',
    },
    topCenter: {
      top: theme.dialogPadding,
      left: theme.dialogPadding,
      right: theme.dialogPadding,
      alignItems: 'center',
    },
    topRight: {
      top: theme.dialogPadding,
      right: theme.dialogPadding,
      alignItems: 'flex-end',
    },
    bottomLeft: {
      bottom: theme.dialogPadding,
      left: theme.dialogPadding,
      alignItems: 'flex-start',
    },
    bottomCenter: {
      bottom: theme.dialogPadding,
      left: theme.dialogPadding,
      right: theme.dialogPadding,
      alignItems: 'center',
    },
    bottomRight: {
      bottom: theme.dialogPadding,
      right: theme.dialogPadding,
      alignItems: 'flex-end',
    },
    plate: {
      // Without a floor the text wraps early inside a shrink-to-fit corner.
      minWidth: toastMinWidth,
      maxWidth: theme.dialogMaxWidth,
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: theme.actionGap,
      paddingHorizontal: theme.buttonPaddingHorizontal,
      paddingVertical: theme.buttonPaddingSmall,
      borderWidth: toastBorderWidth,
      borderRadius: theme.radiusNotice,
      borderColor: theme.border,
      backgroundColor: theme.card,
    },
    destructivePlate: {
      borderColor: theme.destructive,
      backgroundColor: theme.destructive,
    },
    lines: {
      flexShrink: 1,
      gap: 2,
    },
    iconSlot: {
      width: toastLineHeight,
      height: toastLineHeight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    messagePress: {
      flexShrink: 1,
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: theme.actionGap,
    },
    actionButton: {
      alignSelf: 'center',
      justifyContent: 'center',
      minHeight: theme.controlHeightSmall,
      paddingHorizontal: theme.buttonPaddingSmall,
      borderWidth: toastBorderWidth,
      borderColor: theme.border,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.card,
    },
    actionPressed: {
      backgroundColor: theme.secondary,
    },
    actionLabel: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    message: {
      flexShrink: 1,
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '600',
      lineHeight: toastLineHeight,
    },
    errorText: {
      flexShrink: 1,
      color: theme.destructive,
      fontSize: theme.labelSize,
      fontWeight: '600',
      lineHeight: toastLineHeight,
    },
    destructiveText: {
      flexShrink: 1,
      color: theme.destructiveForeground,
      fontSize: theme.labelSize,
      fontWeight: '600',
      lineHeight: toastLineHeight,
    },
    detail: {
      flexShrink: 1,
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      lineHeight: toastLineHeight,
    },
    destructiveDetail: {
      flexShrink: 1,
      color: theme.destructiveForeground,
      fontSize: theme.labelSize,
      lineHeight: toastLineHeight,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function createHiddenOpacity() {
  return new Animated.Value(0)
}

function createEntranceSlide() {
  const entranceSlideDistance = 8

  return new Animated.Value(entranceSlideDistance)
}

function playEntrance(
  opacity: Animated.Value,
  slide: Animated.Value,
  isMotionReduced: boolean,
) {
  const fade = Animated.timing(opacity, {
    toValue: 1,
    duration: ENTRANCE_MILLISECONDS,
    useNativeDriver: canUseNativeDriver(),
  })

  const rise = Animated.timing(slide, {
    toValue: 0,
    duration: pickMotionMilliseconds(isMotionReduced, ENTRANCE_MILLISECONDS),
    useNativeDriver: canUseNativeDriver(),
  })

  Animated.parallel([fade, rise]).start()
}

function createToastId(): string {
  nextToastCount = nextToastCount + 1

  return String(nextToastCount)
}

function readToastDescription(note?: ToastNote): string | null {
  const isNoteMissing = note == null

  if (isNoteMissing) {
    return null
  }

  const description = note.description
  const isDescriptionMissing = description == null

  if (isDescriptionMissing) {
    return null
  }

  return description
}

function readActionLabel(note?: ToastNote): string | null {
  const isNoteMissing = note == null

  if (isNoteMissing) {
    return null
  }

  const actionLabel = note.actionLabel
  const isLabelMissing = actionLabel == null

  if (isLabelMissing) {
    return null
  }

  return actionLabel
}

function readActionPress(note?: ToastNote): (() => void) | null {
  const isNoteMissing = note == null

  if (isNoteMissing) {
    return null
  }

  const onActionPress = note.onActionPress
  const isPressMissing = onActionPress == null

  if (isPressMissing) {
    return null
  }

  return onActionPress
}

function publishToasts() {
  for (const listener of toastListeners) {
    listener()
  }
}

function pushToast(message: string, kind: ToastKind, note?: ToastNote): string {
  const id = createToastId()
  const description = readToastDescription(note)
  const actionLabel = readActionLabel(note)
  const onActionPress = readActionPress(note)

  const nextToast: ShownToast = {
    id,
    message,
    kind,
    description,
    actionLabel,
    onActionPress,
    isHeld: false,
  }

  toastList = [...toastList, nextToast]
  publishToasts()

  return id
}

function dismissToast(id?: string) {
  const isClearingEveryToast = id == null

  if (isClearingEveryToast) {
    toastList = []
    publishToasts()
    return
  }

  function keepOtherToast(shownToast: ShownToast) {
    return shownToast.id != id
  }

  toastList = toastList.filter(keepOtherToast)
  publishToasts()
}

function holdToast(id: string, isHeld: boolean) {
  const isAnyToastChanged = toastList.some(function isChanged(shownToast) {
    return shownToast.id == id && shownToast.isHeld != isHeld
  })

  if (isAnyToastChanged == false) {
    return
  }

  toastList = toastList.map(function holdSameToast(shownToast) {
    if (shownToast.id == id) {
      return { ...shownToast, isHeld }
    }

    return shownToast
  })

  publishToasts()
}

function subscribeToasts(listener: ToastListener) {
  toastListeners = [...toastListeners, listener]

  function unsubscribeFromToasts() {
    function isOtherListener(storedListener: ToastListener) {
      return storedListener != listener
    }

    toastListeners = toastListeners.filter(isOtherListener)
  }

  return unsubscribeFromToasts
}

function readToastList(): readonly ShownToast[] {
  return toastList
}

function showPlainToast(message: string, note?: ToastNote): string {
  return pushToast(message, 'plain', note)
}

function showSuccessToast(message: string, note?: ToastNote): string {
  return pushToast(message, 'success', note)
}

function showDetailToast(message: string, note?: ToastNote): string {
  return pushToast(message, 'info', note)
}

function showWarningToast(message: string, note?: ToastNote): string {
  return pushToast(message, 'warning', note)
}

function showErrorToast(message: string, note?: ToastNote): string {
  return pushToast(message, 'error', note)
}

function showLoadingToast(message: string, note?: ToastNote): string {
  return pushToast(message, 'loading', note)
}

function showDestructiveToast(message: string, note?: ToastNote): string {
  return pushToast(message, 'destructive', note)
}

function readToastPlate(kind: ToastKind, looks: Looks) {
  const isDestructiveToast = kind == 'destructive'

  if (isDestructiveToast) {
    return [looks.plate, looks.destructivePlate]
  }

  return looks.plate
}

function readDetailLook(kind: ToastKind, looks: Looks) {
  if (kind == 'destructive') {
    return looks.destructiveDetail
  }

  return looks.detail
}

function readToastEdge(position: ToastPosition): ToastEdge {
  if (position.startsWith('top')) {
    return 'top'
  }

  return 'bottom'
}

function pickToasterCorner(
  position: ToastPosition,
  looks: Looks,
): ToasterCorner {
  switch (position) {
    case 'top-left':
      return looks.topLeft

    case 'top-center':
      return looks.topCenter

    case 'top-right':
      return looks.topRight

    case 'bottom-left':
      return looks.bottomLeft

    case 'bottom-center':
      return looks.bottomCenter

    case 'bottom-right':
      return looks.bottomRight
  }
}

function pickToastFace(kind: ToastKind, looks: Looks, theme: Theme): ToastFace {
  switch (kind) {
    case 'plain':
      return { icon: null, text: looks.message }

    case 'success':
      return { icon: <CheckMark />, text: looks.message }

    case 'info':
      return { icon: <InfoMark />, text: looks.message }

    case 'warning':
      return { icon: <WarningMark />, text: looks.message }

    case 'error':
      return {
        icon: <CloseMark color={theme.destructive} />,
        text: looks.errorText,
      }

    case 'loading':
      return { icon: <EllipsisMark />, text: looks.message }

    case 'destructive':
      return { icon: null, text: looks.destructiveText }
  }
}

const ENTRANCE_MILLISECONDS = 200

let nextToastCount = 0
let toastList: ShownToast[] = []
let toastListeners: ToastListener[] = []

export const toast: ToastCaller = Object.assign(showPlainToast, {
  success: showSuccessToast,
  info: showDetailToast,
  warning: showWarningToast,
  error: showErrorToast,
  loading: showLoadingToast,
  destructive: showDestructiveToast,
  dismiss: dismissToast,
})

const defaultToastDuration = 4000

prepareLooks(describeLooks)
