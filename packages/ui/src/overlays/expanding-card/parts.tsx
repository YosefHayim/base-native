// How an expanding card works. How it looks is in expanding-card.tsx.
import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import {
  AccessibilityInfo,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import type { SharedWords, SomeWords } from '../design/language'
import { readStatusBarHeight } from '../device/status-bar-height'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useSharedWords } from '../hooks/use-words'
import { ExpandingCardPage } from './expanding-card-page'
import type { CardParts, Frame } from './expanding-card-travel'

export type ExpandingCardLayout = 'column' | 'row'

export interface ExpandingCardProps {
  title: string
  description?: string
  picture: ReactNode
  children: ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (nextOpen: boolean) => void
  layout?: ExpandingCardLayout
  ratio?: number
  words?: SomeWords<Pick<SharedWords, 'close'>>
  topInset?: number
  bottomInset?: number
  style?: StyleProp<ViewStyle>
}

interface ExpandingCardBoxProps
  extends Omit<ExpandingCardProps, 'layout' | 'ratio'> {
  outsideStyle: StyleProp<ViewStyle>
  cardStyle: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  // What the card shows while it is closed.
  face: ReactNode
}

interface MeasuredProps {
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface MeasuredRefs {
  pictureRef: RefObject<ViewInstance | null>
  titleRef: RefObject<ViewInstance | null>
  descriptionRef: RefObject<ViewInstance | null>
}

interface PressState {
  pressed: boolean
}

const SharedMeasuredRefs = createContext<MeasuredRefs | null>(null)

const NO_FRAME: Frame = { x: 0, y: 0, width: 0, height: 0 }

// The closed card, and the page it grows into.
export function ExpandingCardBox({
  title,
  description,
  picture,
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  words: passedWords,
  topInset = 0,
  bottomInset = 0,
  style,
  outsideStyle,
  cardStyle,
  pressedStyle,
  face,
}: ExpandingCardBoxProps) {
  const closeLabel = useSharedWords(passedWords).close
  const isOnScreen = useIsOnScreen()
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )

  const cardRef = useRef<ViewInstance>(null)
  const pressRef = useRef<ViewInstance>(null)
  const pictureRef = useRef<ViewInstance>(null)
  const titleRef = useRef<ViewInstance>(null)
  const descriptionRef = useRef<ViewInstance>(null)

  const [isPageShown, setIsPageShown] = useState(false)
  const [isPlaceEmpty, setIsPlaceEmpty] = useState(false)

  if (isOpen && isOnScreen && isPageShown == false) {
    setIsPageShown(true)
  }

  function openCard() {
    if (isOpen == false) {
      changeOpen(true)
    }
  }

  function closeCard() {
    if (isOpen) {
      changeOpen(false)
    }
  }

  function leavePlace() {
    setIsPlaceEmpty(true)
  }

  function returnToPlace() {
    setIsPageShown(false)
    setIsPlaceEmpty(false)
    moveReaderTo(pressRef.current)
  }

  async function measureParts(stage: ViewInstance | null): Promise<CardParts> {
    // Everything is measured from the stage, which covers the status bar.
    const stagePlace = await measureFrame(stage)
    const stageTop = stagePlace.y - readStatusBarHeight()
    const card = await measureFrame(cardRef.current)
    const picturePlace = await measureFrame(pictureRef.current)
    const titlePlace = await measureFrame(titleRef.current)
    const descriptionPlace = await measureFrame(descriptionRef.current)

    return {
      card: measureFrom({ ...stagePlace, y: stageTop }, card),
      picture: measureFrom(card, picturePlace),
      title: measureFrom(card, titlePlace),
      description: measureFrom(card, descriptionPlace),
    }
  }

  function pickCardLook({ pressed }: PressState) {
    return [
      cardStyle,
      pressed && pressedStyle,
      isPlaceEmpty && styles.emptyPlace,
    ]
  }

  return (
    <View collapsable={false} ref={cardRef} style={[outsideStyle, style]}>
      <Pressable
        accessibilityLabel={joinWords(title, description)}
        accessibilityRole="button"
        aria-expanded={isOpen}
        onPress={openCard}
        ref={pressRef}
        style={pickCardLook}
      >
        <SharedMeasuredRefs value={{ pictureRef, titleRef, descriptionRef }}>
          {face}
        </SharedMeasuredRefs>
      </Pressable>

      {isPageShown && (
        <ExpandingCardPage
          bottomInset={bottomInset}
          closeLabel={closeLabel}
          description={description}
          measureParts={measureParts}
          onClose={closeCard}
          onLeave={leavePlace}
          onReturn={returnToPlace}
          open={isOpen}
          picture={picture}
          title={title}
          topInset={topInset}
        >
          {children}
        </ExpandingCardPage>
      )}
    </View>
  )
}

// These three tell the page where the picture and the words start from.
export function ExpandingCardPicture({ style, children }: MeasuredProps) {
  const { pictureRef } = useMeasuredRefs()

  return (
    <View collapsable={false} ref={pictureRef} style={style}>
      {children}
    </View>
  )
}

export function ExpandingCardTitle({ style, children }: MeasuredProps) {
  const { titleRef } = useMeasuredRefs()

  return (
    <View collapsable={false} ref={titleRef} style={style}>
      {children}
    </View>
  )
}

export function ExpandingCardDescription({ style, children }: MeasuredProps) {
  const { descriptionRef } = useMeasuredRefs()

  return (
    <View collapsable={false} ref={descriptionRef} style={style}>
      {children}
    </View>
  )
}

function useMeasuredRefs(): MeasuredRefs {
  const measuredRefs = useContext(SharedMeasuredRefs)

  if (measuredRefs == null) {
    throw new Error('Expanding card parts must sit inside ExpandingCard')
  }

  return measuredRefs
}

function joinWords(title: string, description: string | undefined): string {
  if (description == null) {
    return title
  }

  return `${title}, ${description}`
}

function measureFrame(target: ViewInstance | null): Promise<Frame> {
  return new Promise(function askForFrame(resolve) {
    if (target == null) {
      resolve(NO_FRAME)
      return
    }

    target.measureInWindow(function keepFrame(x, y, width, height) {
      resolve({ x, y, width, height })
    })
  })
}

function measureFrom(corner: Frame, frame: Frame): Frame {
  return { ...frame, x: frame.x - corner.x, y: frame.y - corner.y }
}

// On the web the modal itself gives the focus back to what had it before.
function moveReaderTo(target: ViewInstance | null) {
  if (Platform.OS == 'web' || target == null) {
    return
  }

  AccessibilityInfo.sendAccessibilityEvent(target, 'focus')
}

// A web page that is built ahead of time cannot hold a modal, so there an open
// card waits for the screen.
function useIsOnScreen(): boolean {
  return useSyncExternalStore(subscribeToNothing, readOnScreen, readOnServer)
}

function subscribeToNothing() {
  return function stopListening() {}
}

function readOnScreen() {
  return true
}

function readOnServer() {
  return false
}

const styles = StyleSheet.create({
  emptyPlace: {
    opacity: 0,
  },
})
