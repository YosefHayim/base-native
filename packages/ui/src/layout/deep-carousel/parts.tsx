// How a deep carousel works. How it looks is in deep-carousel.tsx.
import {
  Children,
  type ComponentType,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  type KeyDownEvent,
  type LayoutChangeEvent,
  type PanResponderGestureState,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'
import { useWeekSwipe } from '../../dates-and-times/week-strip/swipe'
import { useVibration } from '../../design/design-provider'
import type { SomeWords } from '../../design/language'
import { Announcement } from '../../device/announcement'
import { canUseNativeDriver } from '../../device/native-driver'
import { scrollsUpAndDown } from '../../device/web-touches'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { glideEase } from '../../hooks/use-glide'
import { useOwnValue } from '../../hooks/use-own-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { useWords } from '../../hooks/use-words'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { CardInDepth } from './card'
import {
  followSwipe,
  keepInCards,
  readCardWidth,
  readKeyedCard,
  readSwipedCard,
} from './places'
import { type DeepCarouselWords, englishDeepCarouselWords } from './words'

export interface DeepCarouselProps {
  label: string
  // One DeepCarouselCard for each card.
  children: ReactNode
  // The place of the card in front, counted from zero.
  value?: number
  defaultValue?: number
  onValueChange?: (cardNumber: number) => void
  // On a narrow screen the cards get narrower, so the ones behind stay in sight.
  cardWidth?: number
  cardHeight?: number
  words?: SomeWords<DeepCarouselWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export interface DeepCarouselControlsProps {
  previousWords: string
  nextWords: string
  // Such as "2 of 5".
  position: string
  isFirst: boolean
  isLast: boolean
  isRightToLeft: boolean
  // For the View around the buttons, so the arrow keys turn the cards.
  onKeyDown: (event: KeyDownEvent) => void
  onBack: () => void
  onForward: () => void
}

interface DeepCarouselBoxProps extends DeepCarouselProps {
  Controls: ComponentType<DeepCarouselControlsProps>
  carouselStyle: StyleProp<ViewStyle>
  frameStyle: StyleProp<ViewStyle>
  unseenStyle: StyleProp<ViewStyle>
}

export function DeepCarouselBox({
  label,
  children,
  value,
  defaultValue = 0,
  onValueChange,
  cardWidth: wantedWidth = 260,
  cardHeight = 320,
  words: passedWords,
  style,
  entrance,
  Controls,
  carouselStyle,
  frameStyle,
  unseenStyle,
}: DeepCarouselBoxProps) {
  const words = useWords('deepCarousel', englishDeepCarouselWords, passedWords)
  const vibrate = useVibration()
  const timeScale = useTimeScale()
  const isRightToLeft = useRightToLeft()
  const [currentNumber, changeNumber] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [frameWidth, setFrameWidth] = useState<number | null>(null)
  const [frontName, setFrontName] = useState('')
  const [hasTurned, setHasTurned] = useState(false)

  const cards = Children.toArray(children)
  const cardCount = cards.length
  const frontNumber = keepInCards(currentNumber, cardCount)
  const place = useAnimatedValue(frontNumber)
  const [nearestNumber, setNearestNumber] = useState(frontNumber)
  const swipeStart = useRef(frontNumber)

  const shownFrameWidth = frameWidth ?? USUAL_FRAME_WIDTH
  const cardWidth = readCardWidth(wantedWidth, shownFrameWidth)

  // To the left is forward, and in a right-to-left app to the right.
  let forward = -1

  if (isRightToLeft) {
    forward = 1
  }

  function glideTo(cardNumber: number) {
    Animated.timing(place, {
      toValue: cardNumber,
      duration: TURN_MILLISECONDS * timeScale,
      easing: glideEase,
      useNativeDriver: canUseNativeDriver(),
    }).start()
  }

  function turnTo(cardNumber: number) {
    if (cardNumber == frontNumber) {
      glideTo(frontNumber)
      return
    }

    vibrate('tick')
    setHasTurned(true)
    changeNumber(cardNumber)

    // An app that keeps its own value may also keep the card it had.
    if (value != null) {
      glideTo(frontNumber)
    }
  }

  function startSwipe() {
    swipeStart.current = frontNumber
  }

  function countCards(distance: number) {
    return (distance * forward) / (cardWidth * CARD_SHARE_PER_TURN)
  }

  function followFinger(distance: number) {
    place.setValue(
      followSwipe({
        startNumber: swipeStart.current,
        movedCards: countCards(distance),
        cardCount,
      }),
    )
  }

  function finishSwipe({ dx, vx }: PanResponderGestureState) {
    turnTo(
      readSwipedCard({
        startNumber: swipeStart.current,
        movedCards: countCards(dx),
        speed: countCards(vx * 1000),
        cardCount,
      }),
    )
  }

  function cancelSwipe() {
    glideTo(frontNumber)
  }

  const swipeHandlers = useWeekSwipe({
    onStart: startSwipe,
    onPull: followFinger,
    onLetGo: finishSwipe,
    onCancel: cancelSwipe,
  })

  function handleKeyDown(event: KeyDownEvent) {
    const nextNumber = readKeyedCard({
      key: event.nativeEvent.key,
      cardNumber: frontNumber,
      cardCount,
      isRightToLeft,
    })

    if (nextNumber == null) {
      return
    }

    event.preventDefault()
    turnTo(nextNumber)
  }

  function goBack() {
    turnTo(keepInCards(frontNumber - 1, cardCount))
  }

  function goOn() {
    turnTo(keepInCards(frontNumber + 1, cardCount))
  }

  function measureFrame({ nativeEvent }: LayoutChangeEvent) {
    setFrameWidth(nativeEvent.layout.width)
  }

  useEffect(
    function turnCards() {
      const turning = Animated.timing(place, {
        toValue: frontNumber,
        duration: TURN_MILLISECONDS * timeScale,
        easing: glideEase,
        useNativeDriver: canUseNativeDriver(),
      })

      turning.start()

      return function stopTurning() {
        turning.stop()
      }
    },
    [frontNumber, place, timeScale],
  )

  // Halfway, the next card is as far away as this one. Then it goes on top.
  useEffect(
    function followNearestCard() {
      const listener = place.addListener(function readNearest({ value }) {
        setNearestNumber(keepInCards(Math.round(value), cardCount))
      })

      return function stopFollowing() {
        place.removeListener(listener)
      }
    },
    [cardCount, place],
  )

  if (cardCount == 0) {
    return null
  }

  const position = words.position(frontNumber + 1, cardCount)

  return (
    <Entrance preset={entrance} style={[carouselStyle, style]}>
      <View
        aria-label={label}
        aria-roledescription="carousel"
        role="group"
        style={carouselStyle}
      >
        <View
          {...(cardCount > 1 && swipeHandlers)}
          onLayout={measureFrame}
          style={[
            frameStyle,
            scrollsUpAndDown,
            { height: cardHeight },
            frameWidth == null && unseenStyle,
          ]}
        >
          {cards.map(function placeInDepth(card, cardNumber) {
            return (
              <CardInDepth
                cardNumber={cardNumber}
                cardWidth={cardWidth}
                frameWidth={shownFrameWidth}
                height={cardHeight}
                isInFront={cardNumber == frontNumber}
                // biome-ignore lint/suspicious/noArrayIndexKey: a card is its place
                key={cardNumber}
                nameFrontCard={setFrontName}
                nearestNumber={nearestNumber}
                place={place}
                onBringToFront={turnTo}
              >
                {card}
              </CardInDepth>
            )
          })}
        </View>

        {cardCount > 1 && (
          <Controls
            isFirst={frontNumber == 0}
            isLast={frontNumber == cardCount - 1}
            isRightToLeft={isRightToLeft}
            nextWords={words.next}
            position={position}
            previousWords={words.previous}
            onBack={goBack}
            onForward={goOn}
            onKeyDown={handleKeyDown}
          />
        )}

        {hasTurned && <Announcement words={`${frontName}, ${position}`} />}
      </View>
    </Entrance>
  )
}

const USUAL_FRAME_WIDTH = 340
const TURN_MILLISECONDS = 420
// The finger goes less than a card's width for one card.
const CARD_SHARE_PER_TURN = 0.7
