import { type ReactNode, useRef, useState, useSyncExternalStore } from 'react'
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
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import type { SharedWords, SomeWords } from '../design/language'
import { readStatusBarHeight } from '../device/status-bar-height'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useSharedWords } from '../hooks/use-words'
import { Text } from '../words-and-labels/text'
import { ExpandingCardPage } from './expanding-card-page'
import type { CardParts, Frame } from './expanding-card-travel'

export type ExpandingCardLayout = 'column' | 'row'

interface ExpandingCardProps {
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

interface PressState {
  pressed: boolean
}

export function ExpandingCard({
  title,
  description,
  picture,
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  layout = 'column',
  ratio = 1.5,
  words: passedWords,
  topInset = 0,
  bottomInset = 0,
  style,
}: ExpandingCardProps) {
  const closeLabel = useSharedWords(passedWords).close
  const looks = useLooks(describeLooks)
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

  const isRow = layout == 'row'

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
      looks.card,
      isRow && looks.rowCard,
      pressed && looks.pressedCard,
      isPlaceEmpty && looks.emptyPlace,
    ]
  }

  return (
    <View collapsable={false} ref={cardRef} style={[looks.outside, style]}>
      <Pressable
        accessibilityLabel={joinWords(title, description)}
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        onPress={openCard}
        ref={pressRef}
        style={pickCardLook}
      >
        <View
          collapsable={false}
          ref={pictureRef}
          style={[
            looks.picture,
            isRow && looks.rowPicture,
            isRow == false && { aspectRatio: ratio },
          ]}
        >
          <View style={looks.pictureFill}>{picture}</View>
        </View>

        <View style={[looks.words, isRow && looks.rowWords]}>
          <View collapsable={false} ref={titleRef} style={looks.wordBox}>
            <Text style={looks.title}>{title}</Text>
          </View>

          {description != null && (
            <View
              collapsable={false}
              ref={descriptionRef}
              style={looks.wordBox}
            >
              <Text style={looks.description}>{description}</Text>
            </View>
          )}
        </View>

        <View style={looks.edge} />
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

const NO_FRAME: Frame = { x: 0, y: 0, width: 0, height: 0 }

const ROW_PICTURE_WIDTH = 104

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    outside: {
      alignSelf: 'stretch',
    },
    card: {
      flexGrow: 1,
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
    rowCard: {
      flexDirection: 'row',
    },
    pressedCard: {
      opacity: 0.88,
    },
    emptyPlace: {
      opacity: 0,
    },
    picture: {
      width: '100%',
      overflow: 'hidden',
    },
    rowPicture: {
      width: ROW_PICTURE_WIDTH,
      minHeight: ROW_PICTURE_WIDTH,
    },
    pictureFill: {
      ...StyleSheet.absoluteFill,
    },
    words: {
      gap: 3,
      padding: design.dialogGap,
    },
    rowWords: {
      flex: 1,
      justifyContent: 'center',
    },
    // As wide as its longest line: that decides how far the words can grow.
    wordBox: {
      maxWidth: '100%',
      alignSelf: 'flex-start',
    },
    title: {
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
      letterSpacing: -0.3,
      lineHeight: design.titleSize * 1.25,
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize * 1.4,
    },
    // Lies on the picture too, so the border takes no room from it.
    edge: {
      ...StyleSheet.absoluteFill,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      pointerEvents: 'none',
    },
  })

  return looks
}

prepareLooks(describeLooks)
