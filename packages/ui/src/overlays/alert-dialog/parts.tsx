// How an alert dialog works. How it looks is in alert-dialog.tsx.
import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  type LayoutChangeEvent,
  Modal,
  Pressable,
  type StyleProp,
  type TextInstance,
  type TextStyle,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import {
  readCardPlaces,
  ToastWindow,
  UNKNOWN_CARD,
} from '../../feedback/toast/window'
import { useWindowBackButton } from '../../hooks/use-back-button'
import { useControlledOpen } from '../../hooks/use-controlled-open'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import { describeButton, silenceWindow } from '../floating-panel/page'
import { useModalRoom } from '../use-modal-room'
import { focusWindow } from '../window-focus'
import { WindowTop } from '../window-top'
import { giveWay, WindowWords } from '../window-words'

export type AlertDialogChoiceVariant =
  'primary' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'
export type AlertDialogChoiceSize = 'md' | 'sm' | 'lg'

export interface AlertDialogProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
  entrance?: EntrancePreset
}

export interface AlertDialogTriggerProps {
  children: ReactNode
  label?: string
  style?: StyleProp<ViewStyle>
}

export interface AlertDialogContentProps {
  children: ReactNode
  size?: 'md' | 'sm'
  layout?: 'stacked' | 'horizontal'
  style?: StyleProp<ViewStyle>
}

export interface AlertDialogChoiceProps {
  children: ReactNode
  onPress?: () => void
  variant?: AlertDialogChoiceVariant
  size?: AlertDialogChoiceSize
  style?: StyleProp<ViewStyle>
}

export interface AlertDialogWordsProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface AlertDialogWindowProps {
  // The least room between the card and the edges of the screen.
  edgeGap: number
  stageStyle: StyleProp<ViewStyle>
  centerStyle: StyleProp<ViewStyle>
  cardStyle: StyleProp<ViewStyle>
  overlay: ReactNode
  children: ReactNode
}

interface AlertDialogCloserProps {
  onPress: (() => void) | undefined
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface AlertDialogShared {
  isOpen: boolean
  changeOpen: (nextOpen: boolean) => void
  // A screen reader calls the question like its title, and then reads its
  // description.
  titleId: string
  questionRef: RefObject<ViewInstance | null>
}

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const SharedAlertDialogOpen = createContext<AlertDialogShared | null>(null)

export function AlertDialog({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  entrance,
}: AlertDialogProps) {
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )
  const titleId = useId()
  const questionRef = useRef<ViewInstance | null>(null)

  const openFlags = { isOpen, changeOpen, titleId, questionRef }

  return (
    <Entrance preset={entrance}>
      <SharedAlertDialogOpen value={openFlags}>
        {children}
      </SharedAlertDialogOpen>
    </Entrance>
  )
}

export function AlertDialogOpener({
  children,
  label,
  style,
}: AlertDialogTriggerProps) {
  const openFlags = useAlertDialogOpen()

  function openDialog() {
    openFlags.changeOpen(true)
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-expanded={openFlags.isOpen}
      onPress={openDialog}
      style={style}
    >
      {children}
    </Pressable>
  )
}

// The window over the page, with the card a screen reader starts on.
export function AlertDialogWindow({
  edgeGap,
  stageStyle,
  centerStyle,
  cardStyle,
  overlay,
  children,
}: AlertDialogWindowProps) {
  const openFlags = useAlertDialogOpen()
  const { isOpen, titleId, questionRef } = openFlags
  const room = useModalRoom()
  const goBack = useWindowBackButton(openFlags.isOpen, keepAsking)
  const [cardPlaces, setCardPlaces] = useState(UNKNOWN_CARD)

  function measureCard(event: LayoutChangeEvent) {
    setCardPlaces(readCardPlaces(event))
  }

  useLayoutEffect(
    function startOnQuestion() {
      if (isOpen) {
        focusWindow(questionRef.current)
      }
    },
    [isOpen, questionRef],
  )

  useEffect(
    function hearOneWindow() {
      if (isOpen == false) {
        return
      }

      // React Native Web names its window a dialog only after this effect.
      const nextFrame = requestAnimationFrame(function silenceOuterWindow() {
        silenceWindow(questionRef.current?.parentElement)
      })

      return function stopSilencing() {
        cancelAnimationFrame(nextFrame)
      }
    },
    [isOpen, questionRef],
  )

  return (
    <Modal
      animationType="fade"
      navigationBarTranslucent={room.coversBars}
      statusBarTranslucent={room.coversBars}
      transparent
      visible={openFlags.isOpen}
      onRequestClose={goBack}
    >
      <View style={stageStyle}>
        {overlay}

        <View
          pointerEvents="box-none"
          style={[
            centerStyle,
            {
              paddingTop: edgeGap + room.top,
              paddingBottom: edgeGap + room.bottom + room.keyboard,
            },
          ]}
        >
          <ToastWindow card={cardPlaces} isOpen={isOpen}>
            <View
              accessibilityViewIsModal
              aria-labelledby={titleId}
              aria-modal
              ref={questionRef}
              role="alertdialog"
              style={[giveWay, cardStyle]}
              tabIndex={-1}
              onLayout={measureCard}
            >
              <WindowTop coversBars={room.coversBars}>{children}</WindowTop>
            </View>
          </ToastWindow>
        </View>
      </View>
    </Modal>
  )
}

export function AlertDialogHeading({ children, style }: AlertDialogWordsProps) {
  const { titleId } = useAlertDialogOpen()

  return (
    <WindowWords style={giveWay}>
      <Text accessibilityRole="header" nativeID={titleId} style={style}>
        {children}
      </Text>
    </WindowWords>
  )
}

export function AlertDialogExplanation({
  children,
  style,
}: AlertDialogWordsProps) {
  const { questionRef } = useAlertDialogOpen()
  const descriptionId = useId()
  const descriptionRef = useRef<TextInstance | null>(null)

  useEffect(
    function describeQuestion() {
      describeButton(questionRef.current, descriptionRef.current)
    },
    [questionRef],
  )

  return (
    <WindowWords>
      <Text nativeID={descriptionId} ref={descriptionRef} style={style}>
        {children}
      </Text>
    </WindowWords>
  )
}

// A button that answers the question, so the dialog closes.
export function AlertDialogCloser({
  onPress,
  style,
  children,
}: AlertDialogCloserProps) {
  const openFlags = useAlertDialogOpen()

  function answerQuestion() {
    if (onPress != null) {
      onPress()
    }

    openFlags.changeOpen(false)
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={answerQuestion}
      style={style}
    >
      {children}
    </Pressable>
  )
}

function useAlertDialogOpen(): AlertDialogShared {
  const openFlags = useContext(SharedAlertDialogOpen)

  if (openFlags == null) {
    throw new Error('Alert dialog parts must sit inside AlertDialog')
  }

  return openFlags
}

// The dialog waits for a button, so the back press closes only a list in it.
function keepAsking() {
  return
}
