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
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { theme } from './theme'

const ENTRANCE_MILLISECONDS = 200
const TOAST_BORDER_WIDTH = 1

function createHiddenOpacity() {
  return new Animated.Value(0)
}

function createEntranceSlide() {
  const entranceSlideDistance = 8

  return new Animated.Value(entranceSlideDistance)
}

function playEntrance(opacity: Animated.Value, slide: Animated.Value) {
  const fade = Animated.timing(opacity, {
    toValue: 1,
    duration: ENTRANCE_MILLISECONDS,
    useNativeDriver: true,
  })

  const rise = Animated.timing(slide, {
    toValue: 0,
    duration: ENTRANCE_MILLISECONDS,
    useNativeDriver: true,
  })

  Animated.parallel([fade, rise]).start()
}

export type ToastVariant =
  | 'default'
  | 'gray'
  | 'brand'
  | 'destructive'
  | 'warning'
  | 'success'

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

interface ToastShare {
  toastId: string | null
  variant: ToastVariant
}

// toast() runs after mount, so the latest publisher is kept here.
let boundToast: ((call: ToastCall) => string) | null = null

let nextToastNumber = 0

const sharedToastShelf = createContext<ToastShelf | null>(null)
const sharedToast = createContext<ToastShare | null>(null)

const closeSlotWidth =
  theme.controlHeightSmall + theme.captionGap + theme.actionGap

const progressTrackHeight = 8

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
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.card,
    borderColor: theme.border,
  },
  defaultPlate: {
    borderColor: theme.border,
  },
  grayPlate: {
    borderColor: theme.mutedForeground,
  },
  brandPlate: {
    borderColor: theme.primary,
  },
  destructivePlate: {
    borderColor: theme.destructive,
  },
  warningPlate: {
    borderColor: theme.foreground,
  },
  successPlate: {
    borderColor: theme.primary,
  },
  title: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  defaultTitle: {
    color: theme.foreground,
  },
  grayTitle: {
    color: theme.mutedForeground,
  },
  brandTitle: {
    color: theme.primary,
  },
  destructiveTitle: {
    color: theme.destructive,
  },
  warningTitle: {
    color: theme.foreground,
  },
  successTitle: {
    color: theme.primary,
  },
  withIcon: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.actionGap,
  },
  lines: {
    flexShrink: 1,
    gap: theme.captionGap,
  },
  iconPlate: {
    width: theme.controlHeightLarge,
    height: theme.controlHeightLarge,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: TOAST_BORDER_WIDTH,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.card,
  },
  iconMark: {
    fontSize: theme.labelSize,
    fontWeight: '500',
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
    color: theme.foreground,
    fontSize: theme.labelSize,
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
  closeMark: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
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
  actionLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
})

interface ToastLook {
  plate:
    | (typeof looks)['defaultPlate']
    | (typeof looks)['grayPlate']
    | (typeof looks)['brandPlate']
    | (typeof looks)['destructivePlate']
    | (typeof looks)['warningPlate']
    | (typeof looks)['successPlate']
  title:
    | (typeof looks)['defaultTitle']
    | (typeof looks)['grayTitle']
    | (typeof looks)['brandTitle']
    | (typeof looks)['destructiveTitle']
    | (typeof looks)['warningTitle']
    | (typeof looks)['successTitle']
}

function createToastId() {
  nextToastNumber = nextToastNumber + 1

  return String(nextToastNumber)
}

function clearLeaveTimers(
  pendingLeaves: Map<string, ReturnType<typeof setTimeout>>,
) {
  for (const pendingLeave of pendingLeaves.values()) {
    clearTimeout(pendingLeave)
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

function pickToastLook(variant: ToastVariant): ToastLook {
  switch (variant) {
    case 'default':
      return {
        plate: looks.defaultPlate,
        title: looks.defaultTitle,
      }

    case 'gray':
      return {
        plate: looks.grayPlate,
        title: looks.grayTitle,
      }

    case 'brand':
      return {
        plate: looks.brandPlate,
        title: looks.brandTitle,
      }

    case 'destructive':
      return {
        plate: looks.destructivePlate,
        title: looks.destructiveTitle,
      }

    case 'warning':
      return {
        plate: looks.warningPlate,
        title: looks.warningTitle,
      }

    case 'success':
      return {
        plate: looks.successPlate,
        title: looks.successTitle,
      }
  }
}

function pickToastMark(variant: ToastVariant): string {
  switch (variant) {
    case 'default':
      return 'i'

    case 'gray':
      return 'i'

    case 'brand':
      return 'i'

    case 'destructive':
      return '!'

    case 'warning':
      return '!'

    case 'success':
      return '✓'
  }
}

function publishUnreadyToast(): string {
  throw new Error('toast must be called inside ToastProvider')
}

interface ToastWordsProps {
  children: ReactNode
  style: StyleProp<TextStyle>
}

function ToastWords({ children, style }: ToastWordsProps) {
  const isWords = typeof children == 'string'

  if (isWords) {
    return <Text style={style}>{children}</Text>
  }

  return children
}

interface ToastProviderProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function ToastProvider({ children, style }: ToastProviderProps) {
  const [toasts, setToasts] = useState<readonly ToastNotice[]>([])
  const leaveTimers = useRef(new Map<string, ReturnType<typeof setTimeout>>())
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

    clearTimeout(pendingLeave)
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

    const pendingLeave = setTimeout(leaveToast, toastStayMilliseconds)

    leaveTimers.current.set(toastId, pendingLeave)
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

  return (
    <sharedToastShelf.Provider value={shelf}>
      <View
        // The host is the anchor for the bottom stack, so layout must keep it.
        collapsable={false}
        pointerEvents="box-none"
        style={[looks.host, style]}
      >
        {children}
      </View>
    </sharedToastShelf.Provider>
  )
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

interface ToastViewportProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function ToastViewport({ children, style }: ToastViewportProps) {
  const viewportLook = [looks.viewport, style]

  return (
    <View pointerEvents="box-none" style={viewportLook}>
      {children}
    </View>
  )
}

interface ToastProgressLabelProps {
  label: string | null
}

function ToastProgressLabel({ label }: ToastProgressLabelProps) {
  const isLabelMissing = label == null

  if (isLabelMissing) {
    return null
  }

  return <Text style={looks.description}>{label}</Text>
}

interface ToastProgressTrackProps {
  label: string | null
  portion: number | null
}

function ToastProgressTrack({ label, portion }: ToastProgressTrackProps) {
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
  const share = useToastPart()
  const chosenLook = pickToastLook(share.variant)
  const mark = pickToastMark(share.variant)
  const markLook = [looks.iconMark, chosenLook.title]
  const plateLook = [looks.iconPlate, chosenLook.plate]

  return (
    <View style={plateLook}>
      <Text style={markLook}>{mark}</Text>
    </View>
  )
}

interface ToastProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  toastId?: string
  variant?: ToastVariant
  progressPortion?: number | null
  progressLabel?: string | null
}

export function Toast({
  children,
  style,
  toastId,
  variant = 'default',
  progressPortion = null,
  progressLabel = null,
}: ToastProps) {
  const [opacity] = useState(createHiddenOpacity)
  const [slide] = useState(createEntranceSlide)

  useEffect(
    function fadeCardIn() {
      playEntrance(opacity, slide)
    },
    [opacity, slide],
  )

  const chosenLook = pickToastLook(variant)
  const plateLook = [looks.plate, chosenLook.plate, style]
  const entranceLook = { opacity, transform: [{ translateY: slide }] }

  const share: ToastShare = {
    toastId: toastId ?? null,
    variant,
  }

  return (
    <sharedToast.Provider value={share}>
      <Animated.View
        accessibilityRole="alert"
        pointerEvents="auto"
        style={[plateLook, entranceLook]}
      >
        {children}
        <ToastProgressTrack label={progressLabel} portion={progressPortion} />
      </Animated.View>
    </sharedToast.Provider>
  )
}

interface ToastTextProps {
  children?: ReactNode
  style?: StyleProp<TextStyle>
}

export function ToastTitle({ children, style }: ToastTextProps) {
  const share = useToastPart()
  const chosenLook = pickToastLook(share.variant)
  const titleLook = [looks.title, chosenLook.title, style]

  return <ToastWords style={titleLook}>{children}</ToastWords>
}

export function ToastDescription({ children, style }: ToastTextProps) {
  const isDescriptionMissing = children == null

  if (isDescriptionMissing) {
    return null
  }

  return <ToastWords style={[looks.description, style]}>{children}</ToastWords>
}

interface ToastCloseProps {
  style?: StyleProp<ViewStyle>
  onPress?: () => void
  label?: string
}

export function ToastClose({ style, onPress, label }: ToastCloseProps) {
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
      <Text style={looks.closeMark}>×</Text>
    </Pressable>
  )
}

interface ToastActionProps {
  children: ReactNode
  onPress: () => void
  style?: StyleProp<ViewStyle>
}

export function ToastAction({ children, onPress, style }: ToastActionProps) {
  const actionLook = [looks.action, style]

  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={actionLook}>
      <ToastWords style={looks.actionLabel}>{children}</ToastWords>
    </Pressable>
  )
}

interface ToastCardProps {
  notice: ToastNotice
}

function ToastCard({ notice }: ToastCardProps) {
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

interface ToastStackProps {
  notices: readonly ToastNotice[]
  style: StyleProp<ViewStyle> | undefined
}

function ToastStack({ notices, style }: ToastStackProps) {
  const isStyleMissing = style == null

  if (isStyleMissing) {
    return <ToastViewport>{notices.map(showNotice)}</ToastViewport>
  }

  return <ToastViewport style={style}>{notices.map(showNotice)}</ToastViewport>
}

interface ToasterProps {
  style?: StyleProp<ViewStyle>
}

export function Toaster({ style }: ToasterProps) {
  const shelf = useToast()
  const isShelfEmpty = shelf.toasts.length == 0

  if (isShelfEmpty) {
    return null
  }

  return <ToastStack notices={shelf.toasts} style={style} />
}

export function toast(call: ToastCall): string {
  const publishToast = boundToast
  const isProviderMissing = publishToast == null

  if (isProviderMissing) {
    throw new Error('toast must be called inside ToastProvider')
  }

  return publishToast(call)
}
