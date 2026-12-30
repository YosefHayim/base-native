// How a notification stack works. How it looks is in notification-stack.tsx.
import {
  type ComponentRef,
  createContext,
  type ReactNode,
  type Ref,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  type FocusEvent,
  type KeyDownEvent,
  Platform,
  type PointerEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  useWindowDimensions,
  type ViewStyle,
} from 'react-native'
import { prepareStyles, useStyles } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { canUseNativeDriver } from '../device/native-driver'
import { scrollsUpAndDown } from '../device/web-touches'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { glideEase } from '../hooks/use-glide'
import { useOwnValue } from '../hooks/use-own-value'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  placeCard,
  readStackHeight,
  readTrail,
} from './notification-stack-places'
import {
  FLIGHT_DISTANCE,
  flyAway,
  useCardSwipe,
} from './notification-stack-swipe'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    notificationStack: NotificationStackWords
  }
}

interface NotificationStackWords {
  showLess: string
  clearAll: string
  remove: string
  countNotifications: (count: number) => string
}

const englishWords = {
  showLess: 'Show less',
  clearAll: 'Clear all',
  // Only heard, with a screen reader.
  remove: 'Remove',
  // How many are in the closed pile, which holds two or more.
  countNotifications(count: number) {
    return `${count} notifications`
  },
}

export interface StackedNotification {
  // Its own name in the list, such as the id from your server.
  name: string
  title: string
  description: string
  time?: string
  media?: ReactNode
}

interface CardLooks {
  cardStyle: StyleProp<ViewStyle>
  faceStyle: StyleProp<ViewStyle>
  // The cross that removes a card on the web, and where it sits.
  crossStyle: StyleProp<ViewStyle>
  cross: ReactNode
}

interface StackBoxProps extends NotificationStackProps, CardLooks {
  cardHeight: number
  headerStyle: StyleProp<ViewStyle>
  // What the open stack shows above its cards.
  header: ReactNode
  drawFace: (notification: StackedNotification) => ReactNode
}

interface StackHeaderButtonProps {
  does: 'showLess' | 'clearAll'
  style: StyleProp<ViewStyle>
  labelStyle: StyleProp<TextStyle>
}

interface HeaderActions {
  showLess: HeaderAction | null
  clearAll: HeaderAction | null
}

interface HeaderAction {
  label: string
  onPress: () => void
}

const SharedStackHeader = createContext<HeaderActions>({
  showLess: null,
  clearAll: null,
})

export interface NotificationStackProps {
  label: string
  notifications: readonly StackedNotification[]
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (isOpen: boolean) => void
  onPress?: (notificationName: string) => void
  // Without it nothing can be swiped away.
  onRemove?: (notificationNames: readonly string[]) => void
  words?: SomeWords<NotificationStackWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface StackCardProps extends CardLooks {
  children: ReactNode
  notification: StackedNotification
  index: number
  isPile: boolean
  isOpen: boolean
  cardHeight: number
  // It came while people were looking, so it drops in.
  arrives: boolean
  spokenName: string
  removeLabel: string
  pileShift: Animated.Value
  pressable: Ref<ComponentRef<typeof Pressable>>
  onPress: (() => void) | null
  onRemove: (() => void) | null
}

export function StackBox({
  cardHeight: usualCardHeight,
  headerStyle,
  header,
  drawFace,
  cardStyle,
  faceStyle,
  crossStyle,
  cross,
  label,
  notifications,
  open,
  defaultOpen = false,
  onOpenChange,
  onPress,
  onRemove,
  words: passedWords,
  style,
  entrance,
}: StackBoxProps) {
  const words = useWords('notificationStack', englishWords, passedWords)
  const { fontScale } = useWindowDimensions()
  const isRightToLeft = useRightToLeft()
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const firstCard = useRef<ComponentRef<typeof Pressable>>(null)
  const [pressCount, setPressCount] = useState(0)
  const [wantsOpen, setWantsOpen] = useOwnValue(open, defaultOpen)
  const [hasChanged, setHasChanged] = useState(false)
  const pileShift = useAnimatedValue(0)

  const count = notifications.length
  const isPile = count > 1
  const isOpen = isPile && wantsOpen
  const cardHeight = usualCardHeight * Math.max(1, fontScale)
  const height = readStackHeight({ count, isOpen, cardHeight })
  const listedNames = notifications.map(readName)
  const listKey = listedNames.join(' ')
  const [knownList, setKnownList] = useState(listKey)
  const spokenCount = words.countNotifications(count)

  const shownHeight = useAnimatedValue(height)

  if (knownList != listKey) {
    setKnownList(listKey)
    setHasChanged(true)
  }

  useEffect(
    function makeRoom() {
      const growing = Animated.timing(shownHeight, {
        toValue: height,
        duration: FAN_MILLISECONDS * timeScale,
        easing: glideEase,
        useNativeDriver: false,
      })

      growing.start()
    },
    [height, shownHeight, timeScale],
  )

  // Cards that come back must not start where the last ones flew to.
  useLayoutEffect(
    function bringPileBack() {
      if (listKey != null) {
        pileShift.setValue(0)
      }
    },
    [listKey, pileShift],
  )

  // What was pressed is replaced, so the focus would be lost with it.
  useEffect(
    function keepFocusOnFirstCard() {
      if (pressCount > 0 && Platform.OS == 'web') {
        firstCard.current?.focus()
      }
    },
    [pressCount],
  )

  function changeOpen(nextOpen: boolean) {
    setPressCount(pressCount + 1)
    setWantsOpen(nextOpen)
    onOpenChange?.(nextOpen)
  }

  function fanOut() {
    changeOpen(true)
  }

  function pileUp() {
    changeOpen(false)
  }

  function removeAll() {
    setWantsOpen(false)
    onRemove?.(listedNames)
  }

  function clearAll() {
    let side = 1

    if (isRightToLeft) {
      side = -1
    }

    flyAway({
      shift: pileShift,
      side,
      isMotionReduced,
      timeScale,
      onGone: removeAll,
    })
  }

  function handleKeyDown(event: KeyDownEvent) {
    if (event.nativeEvent.key == 'Escape' && isOpen) {
      event.stopPropagation()
      pileUp()
    }
  }

  function pickClearAll() {
    if (onRemove == null) {
      return null
    }

    return { label: words.clearAll, onPress: clearAll }
  }

  const headerActions = {
    showLess: { label: words.showLess, onPress: pileUp },
    clearAll: pickClearAll(),
  }

  return (
    <Entrance preset={entrance} style={style}>
      <Animated.View
        accessibilityLabel={label}
        onKeyDown={handleKeyDown}
        role="group"
        style={{ height: shownHeight }}
      >
        {isOpen && (
          <Entrance preset="fade" style={headerStyle}>
            <SharedStackHeader value={headerActions}>
              {header}
            </SharedStackHeader>
          </Entrance>
        )}

        {notifications.map(function showCard(notification, index) {
          const notificationWords = `${notification.title}, ${notification.description}`
          let spokenName = notificationWords
          let ref: Ref<ComponentRef<typeof Pressable>> = null

          if (index == 0) {
            ref = firstCard
          }

          if (isPile && isOpen == false) {
            spokenName = `${label}, ${spokenCount}. ${notificationWords}`
          }

          function removeOne() {
            onRemove?.([notification.name])
          }

          function pressOne() {
            onPress?.(notification.name)
          }

          function pickPress() {
            if (isPile && isOpen == false) {
              return fanOut
            }

            if (onPress == null) {
              return null
            }

            return pressOne
          }

          function pickRemove() {
            if (onRemove == null) {
              return null
            }

            if (isPile && isOpen == false) {
              return removeAll
            }

            return removeOne
          }

          return (
            <StackCard
              arrives={hasChanged}
              cardHeight={cardHeight}
              removeLabel={words.remove}
              index={index}
              isOpen={isOpen}
              isPile={isPile}
              key={notification.name}
              notification={notification}
              onRemove={pickRemove()}
              onPress={pickPress()}
              pileShift={pileShift}
              pressable={ref}
              spokenName={spokenName}
              cardStyle={cardStyle}
              faceStyle={faceStyle}
              crossStyle={crossStyle}
              cross={cross}
            >
              {drawFace(notification)}
            </StackCard>
          )
        })}
      </Animated.View>
    </Entrance>
  )
}

function StackCard({
  notification,
  index,
  isPile,
  isOpen,
  cardHeight,
  arrives,
  spokenName,
  removeLabel,
  pileShift,
  pressable,
  onPress,
  onRemove,
  cardStyle,
  faceStyle,
  crossStyle,
  cross,
  children,
}: StackCardProps) {
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const place = placeCard({ index, isOpen, cardHeight })
  const { top, scale, opacity } = place
  const isBehind = isPile && isOpen == false && index > 0
  const [isHovered, setIsHovered] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const cardShift = useAnimatedValue(0)

  const [moves] = useState(function createMoves() {
    if (arrives) {
      return {
        top: new Animated.Value(top - ARRIVAL_DISTANCE),
        scale: new Animated.Value(scale),
        opacity: new Animated.Value(0),
      }
    }

    return {
      top: new Animated.Value(top),
      scale: new Animated.Value(scale),
      opacity: new Animated.Value(opacity),
    }
  })

  useEffect(
    function moveToPlace() {
      const useNativeDriver = canUseNativeDriver()

      if (isMotionReduced) {
        moves.top.setValue(top)
        moves.scale.setValue(scale)
        moves.opacity.setValue(opacity)
        return
      }

      const spring = { stiffness: 260, damping: 27, useNativeDriver }
      const moving = Animated.sequence([
        // The cards leave the pile one after the other, like a hand of cards.
        Animated.delay(Math.min(index, LAST_DELAYED_CARD) * CARD_DELAY),
        Animated.parallel([
          Animated.spring(moves.top, { ...spring, toValue: top }),
          Animated.spring(moves.scale, { ...spring, toValue: scale }),
          Animated.timing(moves.opacity, {
            toValue: opacity,
            duration: FADE_MILLISECONDS * timeScale,
            useNativeDriver,
          }),
        ]),
      ])

      moving.start()

      return function stopMoving() {
        moving.stop()
      }
    },
    [index, isMotionReduced, moves, opacity, scale, timeScale, top],
  )

  // A closed pile is pulled away as a whole, an open one card by card.
  let shift = cardShift

  if (isPile && isOpen == false) {
    shift = pileShift
  }

  function remove() {
    onRemove?.()
  }

  const { isAfterSwipe, swipeHandlers } = useCardSwipe({
    shift,
    disabled: onRemove == null,
    onSwipedAway: remove,
  })

  function removeByButton() {
    flyAway({ shift, side: 1, isMotionReduced, timeScale, onGone: remove })
  }

  function handlePress() {
    if (isAfterSwipe()) {
      return
    }

    onPress?.()
  }

  function handleKeyDown(event: KeyDownEvent) {
    const { key } = event.nativeEvent

    if (onRemove != null && (key == 'Delete' || key == 'Backspace')) {
      event.preventDefault()
      removeByButton()
    }
  }

  function startHover(event: PointerEvent) {
    // A finger never leaves, so it doesn't count.
    if (event.nativeEvent.pointerType != 'touch') {
      setIsHovered(true)
    }
  }

  function endHover() {
    setIsHovered(false)
  }

  function startFocus({ target }: FocusEvent) {
    // On the web a press gives focus too. Only the keyboard shows the cross.
    if (isWebElement(target) && target.matches(':focus-visible') == false) {
      return
    }

    setIsFocused(true)
  }

  function endFocus() {
    setIsFocused(false)
  }

  const across = Animated.add(
    cardShift,
    Animated.multiply(pileShift, readTrail(index)),
  )
  const strength = across.interpolate({
    inputRange: [-FLIGHT_DISTANCE / 2, -120, 0, 120, FLIGHT_DISTANCE / 2],
    outputRange: [0, 1, 1, 1, 0],
    extrapolate: 'clamp',
  })

  const isCrossShown = isHovered || isFocused
  const isPressable = onPress != null

  return (
    <Animated.View
      aria-hidden={isBehind}
      onBlur={endFocus}
      onFocus={startFocus}
      onPointerEnter={startHover}
      onPointerLeave={endHover}
      style={[
        styles.card,
        cardStyle,
        isBehind && styles.behindCard,
        {
          height: cardHeight,
          zIndex: FRONT_LAYER - index,
          opacity: Animated.multiply(moves.opacity, strength),
          transform: [
            { translateX: across },
            { translateY: moves.top },
            { scale: moves.scale },
          ],
        },
      ]}
      {...swipeHandlers}
    >
      <Pressable
        accessibilityActions={describeActions(onRemove != null, removeLabel)}
        accessibilityLabel={spokenName}
        accessibilityRole={pickRole(isPressable)}
        {...pickOpenState(isPile && index == 0, isOpen)}
        focusable={isBehind == false}
        onAccessibilityAction={remove}
        onKeyDown={handleKeyDown}
        onPress={handlePress}
        ref={pressable}
        style={faceStyle}
        tabIndex={pickTabIndex(isBehind)}
      >
        {children}
      </Pressable>

      {Platform.OS == 'web' && onRemove != null && isBehind == false && (
        <Pressable
          accessibilityLabel={`${removeLabel}: ${notification.title}`}
          accessibilityRole="button"
          hitSlop={6}
          onPress={removeByButton}
          style={[
            crossStyle,
            styles.hiddenCross,
            isCrossShown && styles.shownCross,
          ]}
        >
          {cross}
        </Pressable>
      )}
    </Animated.View>
  )
}

interface WebElement {
  matches: (selector: string) => boolean
}

function isWebElement(element: unknown): element is WebElement {
  return typeof element == 'object' && element != null && 'matches' in element
}

// Nothing to clear shows no button for it.
export function StackHeaderButton({
  does,
  style,
  labelStyle,
}: StackHeaderButtonProps) {
  const headerAction = useContext(SharedStackHeader)[does]

  if (headerAction == null) {
    return null
  }

  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={8}
      onPress={headerAction.onPress}
      style={style}
    >
      <Text style={labelStyle}>{headerAction.label}</Text>
    </Pressable>
  )
}

const ARRIVAL_DISTANCE = 28
const FAN_MILLISECONDS = 320
const FADE_MILLISECONDS = 180
const CARD_DELAY = 22
const LAST_DELAYED_CARD = 6
const FRONT_LAYER = 100

function readName(notification: StackedNotification): string {
  return notification.name
}

function describeActions(canRemove: boolean, removeLabel: string) {
  if (canRemove) {
    return [{ name: 'remove', label: removeLabel }]
  }

  return []
}

function pickRole(isPressable: boolean) {
  if (isPressable) {
    return 'button'
  }

  return undefined
}

function pickOpenState(isFirstOfPile: boolean, isOpen: boolean) {
  if (isFirstOfPile) {
    return { 'aria-expanded': isOpen }
  }

  return {}
}

function pickTabIndex(isBehind: boolean) {
  if (isBehind) {
    return -1
  }

  return 0
}

function createStyles() {
  const styles = StyleSheet.create({
    card: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      ...scrollsUpAndDown,
      userSelect: 'none',
    },
    behindCard: {
      pointerEvents: 'none',
    },
    hiddenCross: {
      opacity: 0,
      pointerEvents: 'none',
    },
    shownCross: {
      opacity: 1,
      pointerEvents: 'auto',
    },
  })

  return styles
}

prepareStyles(createStyles)
