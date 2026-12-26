import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { CheckMark } from './check-mark'
import { Entrance, type EntrancePreset } from './entrance'
import { type LeaveTimer, startLeaveTimer } from './leave-timer'
import { CloseMark, InfoMark, WarningMark } from './marks'
import { canUseNativeDriver } from './native-driver'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'
import { swipePlateLook, swipeWordsLook, useSwipeAway } from './use-swipe-away'

export type ToastVariant =
  'default' | 'gray' | 'brand' | 'destructive' | 'warning' | 'success'

interface ToastCall {
  title: string
  description?: string
  variant?: ToastVariant
}

interface ToastNotice {
  id: string
  title: string
  description: string | null
  variant: ToastVariant
}

interface ToastShelf {
  toasts: readonly ToastNotice[]
  toast: (call: ToastCall) => string
  dismiss: (toastId?: string) => void
}

interface ToastTimes {
  pause: (toastId: string) => void
  resume: (toastId: string) => void
}

interface ToastShare {
  toastId: string | null
  variant: ToastVariant
}

interface ToastWordsProps {
  children: ReactNode
  style: StyleProp<TextStyle>
}

interface ToastProviderProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface ToastViewportProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface ToastProgressLabelProps {
  label: string | null
}

interface ToastProgressTrackProps {
  label: string | null
  portion: number | null
}

interface ToastProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  toastId?: string
  variant?: ToastVariant
  progressPortion?: number | null
  progressLabel?: string | null
  onSwipeAway?: () => void
}

interface ToastTextProps {
  children?: ReactNode
  style?: StyleProp<TextStyle>
}

interface ToastCloseProps {
  style?: StyleProp<ViewStyle>
  onPress?: () => void
  label?: string
}

interface ToastActionProps {
  children: ReactNode
  onPress: () => void
  style?: StyleProp<ViewStyle>
}

interface ToastCardProps {
  notice: ToastNotice
}

interface ToasterProps {
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

function ToastWords({ children, style }: ToastWordsProps) {
  const isWords = typeof children == 'string'

  if (isWords) {
    return <Text style={style}>{children}</Text>
  }

  return children
}

export function ToastProvider({ children, style }: ToastProviderProps) {
  const looks = useLooks(describeLooks)
  const [toasts, setToasts] = useState<readonly ToastNotice[]>([])
  const leaveTimers = useRef(new Map<string, LeaveTimer>())
  const publishRef = useRef<(call: ToastCall) => string>(publishUnreadyToast)

  useEffect(function stopLeaveTimersOnUnmount() {
    function stopLeaveTimers() {
      clearLeaveTimers(leaveTimers.current)
    }

    return stopLeaveTimers
  }, [])

  useEffect(function connectToastPublisher() {
    function publishFromShelf(call: ToastCall) {
      return publishRef.current(call)
    }

    boundToast = publishFromShelf

    function disconnectToastPublisher() {
      const isThisPublisher = boundToast == publishFromShelf

      if (isThisPublisher) {
        boundToast = null
      }
    }

    return disconnectToastPublisher
  }, [])

  function forgetTimer(toastId: string) {
    const pendingLeave = leaveTimers.current.get(toastId)

    const isTimerMissing = pendingLeave == null

    if (isTimerMissing) {
      return
    }

    pendingLeave.stop()
    leaveTimers.current.delete(toastId)
  }

  function dismiss(toastId?: string) {
    const isClearingEveryToast = toastId == null

    if (isClearingEveryToast) {
      clearLeaveTimers(leaveTimers.current)

      const emptyShelf: readonly ToastNotice[] = []

      setToasts(emptyShelf)
      return
    }

    forgetTimer(toastId)

    function isOtherNotice(notice: ToastNotice) {
      return notice.id != toastId
    }

    function dropNamedToast(current: readonly ToastNotice[]) {
      return current.filter(isOtherNotice)
    }

    setToasts(dropNamedToast)
  }

  function scheduleLeave(toastId: string) {
    const toastStayMilliseconds = 4000

    function leaveToast() {
      dismiss(toastId)
    }

    const pendingLeave = startLeaveTimer(toastStayMilliseconds, leaveToast)

    leaveTimers.current.set(toastId, pendingLeave)
  }

  function pauseLeave(toastId: string) {
    leaveTimers.current.get(toastId)?.pause()
  }

  function resumeLeave(toastId: string) {
    leaveTimers.current.get(toastId)?.resume()
  }

  function publish(call: ToastCall) {
    const id = createToastId()
    const description = readDescription(call)
    const variant = readVariant(call)

    const notice: ToastNotice = {
      id,
      title: call.title,
      description,
      variant,
    }

    function placeNotice(current: readonly ToastNotice[]) {
      return current.concat(notice)
    }

    setToasts(placeNotice)
    scheduleLeave(id)

    return id
  }

  useEffect(function publishLatestToast() {
    publishRef.current = publish
  })

  const shelf: ToastShelf = {
    toasts,
    toast: publish,
    dismiss,
  }

  const times: ToastTimes = { pause: pauseLeave, resume: resumeLeave }

  return (
    <sharedToastShelf.Provider value={shelf}>
      <sharedToastTimes.Provider value={times}>
        <View
          // The host is the anchor for the bottom stack, so layout must keep it.
          collapsable={false}
          pointerEvents="box-none"
          style={[looks.host, style]}
        >
          {children}
        </View>
      </sharedToastTimes.Provider>
    </sharedToastShelf.Provider>
  )
}

export function ToastViewport({ children, style }: ToastViewportProps) {
  const looks = useLooks(describeLooks)
  const viewportLook = [looks.viewport, style]

  return (
    <View pointerEvents="box-none" style={viewportLook}>
      {children}
    </View>
  )
}

function ToastProgressLabel({ label }: ToastProgressLabelProps) {
  const looks = useLooks(describeLooks)
  const isLabelMissing = label == null

  if (isLabelMissing) {
    return null
  }

  return <Text style={looks.description}>{label}</Text>
}

function ToastProgressTrack({ label, portion }: ToastProgressTrackProps) {
  const looks = useLooks(describeLooks)
  const isPortionMissing = portion == null

  if (isPortionMissing) {
    return null
  }

  const fullPortion = 1
  const emptyPortion = fullPortion - portion
  const fillLook = [looks.progressFill, { flexGrow: portion }]
  const restLook = [looks.progressRest, { flexGrow: emptyPortion }]

  return (
    <View style={looks.progressBlock}>
      <View accessibilityRole="progressbar" style={looks.progressTrack}>
        <View style={fillLook} />
        <View style={restLook} />
      </View>

      <ToastProgressLabel label={label} />
    </View>
  )
}

export function ToastIcon() {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const share = useToastPart()
  const icon = pickToastIcon(share.variant, theme)

  return <View style={looks.iconSlot}>{icon}</View>
}

export function Toast({
  children,
  style,
  toastId,
  variant = 'default',
  progressPortion = null,
  progressLabel = null,
  onSwipeAway,
}: ToastProps) {
  const looks = useLooks(describeLooks)
  const shelf = useContext(sharedToastShelf)
  const times = useContext(sharedToastTimes)
  const isMotionReduced = useReducedMotion()
  const [opacity] = useState(createHiddenOpacity)
  const [slide] = useState(createEntranceSlide)
  const isOnShelf = toastId != null && shelf != null
  const canBeSwiped = isOnShelf || onSwipeAway != null

  function handleSwipeAway() {
    if (isOnShelf) {
      shelf.dismiss(toastId)
    }

    onSwipeAway?.()
  }

  function pickSwipeAnswer() {
    if (canBeSwiped) {
      return handleSwipeAway
    }

    return null
  }

  const { isHeld, moves, plateHandlers, pointerEvents } = useSwipeAway({
    edge: 'bottom',
    opacity,
    onSwipeAway: pickSwipeAnswer(),
  })

  useEffect(
    function fadeCardIn() {
      playEntrance(opacity, slide, isMotionReduced)
    },
    [isMotionReduced, opacity, slide],
  )

  useEffect(
    function waitWhileHeld() {
      if (toastId == null || times == null) {
        return
      }

      if (isHeld) {
        times.pause(toastId)
        return
      }

      times.resume(toastId)
    },
    [isHeld, times, toastId],
  )

  const plateLook = [looks.plate, canBeSwiped && swipePlateLook, style]
  const entranceLook = {
    opacity,
    transform: [...moves, { translateY: slide }],
  }

  const share: ToastShare = {
    toastId: toastId ?? null,
    variant,
  }

  return (
    <sharedToast.Provider value={share}>
      <Animated.View
        {...plateHandlers}
        accessibilityRole="alert"
        pointerEvents={pointerEvents}
        style={[plateLook, entranceLook]}
      >
        {children}
        <ToastProgressTrack label={progressLabel} portion={progressPortion} />
      </Animated.View>
    </sharedToast.Provider>
  )
}

export function ToastTitle({ children, style }: ToastTextProps) {
  const looks = useLooks(describeLooks)
  const share = useToastPart()
  const variantTitleLook = pickToastTitleLook(share.variant, looks)
  const titleLook = [looks.title, variantTitleLook, swipeWordsLook, style]

  return <ToastWords style={titleLook}>{children}</ToastWords>
}

export function ToastDescription({ children, style }: ToastTextProps) {
  const looks = useLooks(describeLooks)
  const isDescriptionMissing = children == null

  if (isDescriptionMissing) {
    return null
  }

  return (
    <ToastWords style={[looks.description, swipeWordsLook, style]}>
      {children}
    </ToastWords>
  )
}

export function ToastClose({ style, onPress, label }: ToastCloseProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const share = useToastPart()
  const shelf = useToast()
  const closeLook = [looks.closeButton, style]

  function handleClosePress() {
    const toastId = share.toastId
    const hasToastId = toastId != null

    if (hasToastId) {
      shelf.dismiss(toastId)
      return
    }

    const isPressMissing = onPress == null

    if (isPressMissing) {
      throw new Error('ToastClose must sit inside a Toast that has an id')
    }

    onPress()
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={handleClosePress}
      style={closeLook}
    >
      <CloseMark color={theme.mutedForeground} />
    </Pressable>
  )
}

export function ToastAction({ children, onPress, style }: ToastActionProps) {
  const looks = useLooks(describeLooks)

  function readActionLook({ pressed }: PressableStateCallbackType) {
    if (pressed) {
      return [looks.action, looks.actionPressed, style]
    }

    return [looks.action, style]
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={readActionLook}
    >
      <ToastWords style={looks.actionLabel}>{children}</ToastWords>
    </Pressable>
  )
}

function ToastCard({ notice }: ToastCardProps) {
  const looks = useLooks(describeLooks)

  return (
    <Toast toastId={notice.id} variant={notice.variant}>
      <View style={looks.withIcon}>
        <ToastIcon />

        <View style={looks.lines}>
          <ToastTitle>{notice.title}</ToastTitle>
          <ToastDescription>{notice.description}</ToastDescription>
        </View>
      </View>

      <ToastClose />
    </Toast>
  )
}

function showNotice(notice: ToastNotice) {
  return <ToastCard key={notice.id} notice={notice} />
}

export function Toaster({ style, entrance = 'rise' }: ToasterProps) {
  const looks = useLooks(describeLooks)
  const shelf = useToast()
  const isShelfEmpty = shelf.toasts.length == 0

  if (isShelfEmpty) {
    return null
  }

  const viewportLook = [looks.viewport, style]

  return (
    <Entrance pointerEvents="box-none" preset={entrance} style={viewportLook}>
      {shelf.toasts.map(showNotice)}
    </Entrance>
  )
}
const TOAST_BORDER_WIDTH = 1
const progressTrackHeight = 8
const TOAST_LINE_HEIGHT = 20

function describeLooks(theme: Theme) {
  const closeSlotWidth =
    theme.controlHeightSmall + theme.captionGap + theme.actionGap

  const looks = StyleSheet.create({
    host: {
      flex: 1,
      alignSelf: 'stretch',
      width: '100%',
      position: 'relative',
    },
    viewport: {
      position: 'absolute',
      start: 0,
      end: 0,
      bottom: 0,
      gap: theme.actionGap,
      paddingHorizontal: theme.dialogGap,
      paddingBottom: theme.dialogGap,
    },
    plate: {
      alignSelf: 'center',
      width: '100%',
      maxWidth: theme.dialogMaxWidth,
      position: 'relative',
      gap: theme.captionGap,
      paddingStart: theme.buttonPaddingHorizontal,
      paddingEnd: closeSlotWidth,
      paddingVertical: theme.buttonPaddingSmall,
      borderWidth: TOAST_BORDER_WIDTH,
      borderRadius: theme.radiusNotice,
      backgroundColor: theme.card,
      borderColor: theme.border,
    },
    title: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '600',
      lineHeight: TOAST_LINE_HEIGHT,
    },
    defaultTitle: {
      color: theme.foreground,
    },
    grayTitle: {
      color: theme.mutedForeground,
    },
    brandTitle: {
      color: theme.primaryInk,
    },
    destructiveTitle: {
      color: theme.destructive,
    },
    warningTitle: {
      color: theme.foreground,
    },
    successTitle: {
      color: theme.primaryInk,
    },
    withIcon: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: theme.actionGap,
    },
    lines: {
      flexShrink: 1,
      gap: 2,
    },
    iconSlot: {
      width: TOAST_LINE_HEIGHT,
      height: TOAST_LINE_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
    },
    progressBlock: {
      alignSelf: 'stretch',
      gap: theme.captionGap,
    },
    progressTrack: {
      alignSelf: 'stretch',
      flexDirection: 'row',
      width: '100%',
      height: progressTrackHeight,
      overflow: 'hidden',
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.secondary,
    },
    progressFill: {
      flexBasis: 0,
      height: progressTrackHeight,
      backgroundColor: theme.primary,
    },
    progressRest: {
      flexBasis: 0,
    },
    description: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      lineHeight: TOAST_LINE_HEIGHT,
    },
    closeButton: {
      position: 'absolute',
      top: theme.captionGap,
      end: theme.captionGap,
      minWidth: theme.controlHeightSmall,
      minHeight: theme.controlHeightSmall,
      alignItems: 'center',
      justifyContent: 'center',
    },
    action: {
      alignSelf: 'flex-start',
      justifyContent: 'center',
      minHeight: theme.controlHeightSmall,
      paddingHorizontal: theme.buttonPaddingSmall,
      borderWidth: TOAST_BORDER_WIDTH,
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

function createToastId() {
  nextToastNumber = nextToastNumber + 1

  return String(nextToastNumber)
}

function clearLeaveTimers(pendingLeaves: Map<string, LeaveTimer>) {
  for (const pendingLeave of pendingLeaves.values()) {
    pendingLeave.stop()
  }

  pendingLeaves.clear()
}

function readDescription(call: ToastCall): string | null {
  const description = call.description
  const isDescriptionMissing = description == null

  if (isDescriptionMissing) {
    return null
  }

  return description
}

function readVariant(call: ToastCall): ToastVariant {
  const variant = call.variant
  const isVariantMissing = variant == null

  if (isVariantMissing) {
    return 'default'
  }

  return variant
}

function pickToastTitleLook(variant: ToastVariant, looks: Looks) {
  switch (variant) {
    case 'default':
      return looks.defaultTitle

    case 'gray':
      return looks.grayTitle

    case 'brand':
      return looks.brandTitle

    case 'destructive':
      return looks.destructiveTitle

    case 'warning':
      return looks.warningTitle

    case 'success':
      return looks.successTitle
  }
}

function pickToastIcon(variant: ToastVariant, theme: Theme): ReactNode {
  switch (variant) {
    case 'default':
      return <InfoMark color={theme.foreground} />

    case 'gray':
      return <InfoMark color={theme.mutedForeground} />

    case 'brand':
      return <InfoMark color={theme.primaryInk} />

    case 'destructive':
      return <WarningMark color={theme.destructive} />

    case 'warning':
      return <WarningMark color={theme.foreground} />

    case 'success':
      return <CheckMark />
  }
}

function publishUnreadyToast(): string {
  throw new Error('toast must be called inside ToastProvider')
}

export function useToast(): ToastShelf {
  const shelf = useContext(sharedToastShelf)

  const isShelfMissing = shelf == null

  if (isShelfMissing) {
    throw new Error('useToast must sit inside ToastProvider')
  }

  return shelf
}

function useToastPart(): ToastShare {
  const share = useContext(sharedToast)

  const isShareMissing = share == null

  if (isShareMissing) {
    throw new Error('Toast parts must sit inside Toast')
  }

  return share
}

export function toast(call: ToastCall): string {
  const publishToast = boundToast
  const isProviderMissing = publishToast == null

  if (isProviderMissing) {
    throw new Error('toast must be called inside ToastProvider')
  }

  return publishToast(call)
}

const ENTRANCE_MILLISECONDS = 200

// toast() runs after mount, so the latest publisher is kept here.
let boundToast: ((call: ToastCall) => string) | null = null

let nextToastNumber = 0

const sharedToastShelf = createContext<ToastShelf | null>(null)
const sharedToastTimes = createContext<ToastTimes | null>(null)
const sharedToast = createContext<ToastShare | null>(null)

prepareLooks(describeLooks)
