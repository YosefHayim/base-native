import { useEffect, useState, useSyncExternalStore } from 'react'
import {
  Animated,
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

const ENTRANCE_MILLISECONDS = 200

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

export type ToastPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right'

type ToastKind = 'plain' | 'success' | 'info' | 'warning' | 'error' | 'loading'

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
}

interface ToastCaller {
  (message: string, note?: ToastNote): string
  success(message: string, note?: ToastNote): string
  info(message: string, note?: ToastNote): string
  warning(message: string, note?: ToastNote): string
  error(message: string, note?: ToastNote): string
  loading(message: string, note?: ToastNote): string
  dismiss(id?: string): void
}

interface ToasterProps {
  position?: ToastPosition
  duration?: number
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

type ToastListener = () => void

let nextToastCount = 0
let toastList: ShownToast[] = []
let toastListeners: ToastListener[] = []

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

export const toast: ToastCaller = Object.assign(showPlainToast, {
  success: showSuccessToast,
  info: showDetailToast,
  warning: showWarningToast,
  error: showErrorToast,
  loading: showLoadingToast,
  dismiss: dismissToast,
})

const toastBorderWidth = 1
const toasterLayer = 1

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
    maxWidth: theme.dialogMaxWidth,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.actionGap,
    paddingHorizontal: theme.buttonPaddingHorizontal,
    paddingVertical: theme.buttonPaddingSmall,
    borderWidth: toastBorderWidth,
    borderRadius: theme.radiusMedium,
    borderColor: theme.border,
    backgroundColor: theme.card,
  },
  mark: {
    fontSize: theme.labelSize,
    fontWeight: '500',
    lineHeight: theme.labelSize,
  },
  lines: {
    flexShrink: 1,
    gap: theme.captionGap,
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
  },
  actionLabel: {
    color: theme.primary,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  message: {
    flexShrink: 1,
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  errorText: {
    flexShrink: 1,
    color: theme.destructive,
    fontSize: theme.labelSize,
  },
})

type ToasterCorner =
  | (typeof looks)['topLeft']
  | (typeof looks)['topCenter']
  | (typeof looks)['topRight']
  | (typeof looks)['bottomLeft']
  | (typeof looks)['bottomCenter']
  | (typeof looks)['bottomRight']

type ToastTextLook = (typeof looks)['message'] | (typeof looks)['errorText']

interface ToastFace {
  mark: string
  text: ToastTextLook
}

function pickToasterCorner(position: ToastPosition): ToasterCorner {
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

function pickToastFace(kind: ToastKind): ToastFace {
  switch (kind) {
    case 'plain':
      return { mark: '', text: looks.message }

    case 'success':
      return { mark: '✓', text: looks.message }

    case 'info':
      return { mark: 'i', text: looks.message }

    case 'warning':
      return { mark: '!', text: looks.message }

    case 'error':
      return { mark: '×', text: looks.errorText }

    case 'loading':
      return { mark: '…', text: looks.message }
  }
}

interface ToastMarkProps {
  kind: ToastKind
  mark: string
  textLook: ToastTextLook
}

function ToastMark({ kind, mark, textLook }: ToastMarkProps) {
  const isPlainToast = kind == 'plain'

  if (isPlainToast) {
    return null
  }

  const markLook = [looks.mark, textLook]

  return <Text style={markLook}>{mark}</Text>
}

interface ToastDetailProps {
  description: string | null
  textLook: ToastTextLook
}

function ToastDetail({ description, textLook }: ToastDetailProps) {
  const isDetailMissing = description == null

  if (isDetailMissing) {
    return null
  }

  return <Text style={textLook}>{description}</Text>
}

interface SonnerActionProps {
  label: string | null
  onActionPress: (() => void) | null
}

function SonnerAction({ label, onActionPress }: SonnerActionProps) {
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

  return (
    <Pressable
      accessibilityRole="button"
      onPress={handleActionPress}
      style={looks.actionButton}
    >
      <Text style={looks.actionLabel}>{label}</Text>
    </Pressable>
  )
}

interface ToastPlateProps {
  duration: number
  shownToast: ShownToast
}

function ToastPlate({ duration, shownToast }: ToastPlateProps) {
  const [opacity] = useState(createHiddenOpacity)
  const [slide] = useState(createEntranceSlide)

  useEffect(
    function fadeCardIn() {
      playEntrance(opacity, slide)
    },
    [opacity, slide],
  )

  useEffect(
    function leaveAfterDuration() {
      function leaveThisToast() {
        dismissToast(shownToast.id)
      }

      const leaveTimer = setTimeout(leaveThisToast, duration)

      function cancelLeave() {
        clearTimeout(leaveTimer)
      }

      return cancelLeave
    },
    [duration, shownToast.id],
  )

  function handlePlatePress() {
    dismissToast(shownToast.id)
  }

  const toastFace = pickToastFace(shownToast.kind)
  const entranceLook = { opacity, transform: [{ translateY: slide }] }

  return (
    <Animated.View style={entranceLook}>
      <View style={looks.plate}>
        <Pressable
          accessibilityRole="alert"
          onPress={handlePlatePress}
          style={looks.messagePress}
        >
          <ToastMark
            kind={shownToast.kind}
            mark={toastFace.mark}
            textLook={toastFace.text}
          />

          <View style={looks.lines}>
            <Text style={toastFace.text}>{shownToast.message}</Text>
            <ToastDetail
              description={shownToast.description}
              textLook={toastFace.text}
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

const defaultToastDuration = 4000

export function Toaster({
  position = 'bottom-right',
  duration = defaultToastDuration,
  style,
  entrance = 'rise',
}: ToasterProps) {
  const shownToasts = useSyncExternalStore(
    subscribeToasts,
    readToastList,
    readToastList,
  )

  const chosenCorner = pickToasterCorner(position)
  const toasterLook = [looks.stack, chosenCorner, style]

  function showToastPlate(shownToast: ShownToast) {
    return (
      <ToastPlate
        duration={duration}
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
