import {
  type ComponentRef,
  type ReactNode,
  type Ref,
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
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'
import { useIsRightToLeft } from '../charts/chart-axis'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { canUseNativeDriver } from '../device/native-driver'
import { scrollsUpAndDown } from '../device/web-touches'
import { glideEase } from '../hooks/use-glide'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { CloseMark } from '../icons/marks'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import {
  HEADER_HEIGHT,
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

interface NotificationStackProps {
  label: string
  notifications: readonly StackedNotification[]
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (isOpen: boolean) => void
  onPress?: (notificationName: string) => void
  // Without it nothing can be swiped away.
  onRemove?: (notificationNames: readonly string[]) => void
  countLabel?: string
  showLessLabel?: string
  clearLabel?: string
  removeLabel?: string
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface StackCardProps {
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

export function NotificationStack({
  label,
  notifications,
  open,
  defaultOpen = false,
  onOpenChange,
  onPress,
  onRemove,
  countLabel,
  showLessLabel,
  clearLabel,
  removeLabel,
  style,
  entrance,
}: NotificationStackProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('notificationStack', englishWords, {
    showLess: showLessLabel,
    clearAll: clearLabel,
    remove: removeLabel,
  })
  const { fontScale } = useWindowDimensions()
  const isRightToLeft = useIsRightToLeft()
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const firstCard = useRef<ComponentRef<typeof Pressable>>(null)
  const [pressCount, setPressCount] = useState(0)
  const [storedOpen, setStoredOpen] = useState(defaultOpen)
  const [hasChanged, setHasChanged] = useState(false)
  const [pileShift] = useState(function createPileShift() {
    return new Animated.Value(0)
  })

  const count = notifications.length
  const isPile = count > 1
  const isOpen = isPile && (open ?? storedOpen)
  const cardHeight = CARD_HEIGHT * Math.max(1, fontScale)
  const height = readStackHeight({ count, isOpen, cardHeight })
  const listedNames = notifications.map(readName)
  const listKey = listedNames.join(' ')
  const [knownList, setKnownList] = useState(listKey)
  let spokenCount = words.countNotifications(count)

  if (countLabel != null) {
    spokenCount = `${count} ${countLabel}`
  }

  const [shownHeight] = useState(function createShownHeight() {
    return new Animated.Value(height)
  })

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
    setStoredOpen(nextOpen)
    onOpenChange?.(nextOpen)
  }

  function fanOut() {
    changeOpen(true)
  }

  function pileUp() {
    changeOpen(false)
  }

  function removeAll() {
    setStoredOpen(false)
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

  return (
    <Entrance preset={entrance} style={[looks.frame, style]}>
      <Animated.View
        accessibilityLabel={label}
        onKeyDown={handleKeyDown}
        role="group"
        style={{ height: shownHeight }}
      >
        {isOpen && (
          <Entrance preset="fade" style={looks.header}>
            <Text numberOfLines={1} style={looks.label}>
              {label}
            </Text>

            <HeaderButton label={words.showLess} onPress={pileUp} />

            {onRemove != null && (
              <HeaderButton label={words.clearAll} onPress={clearAll} />
            )}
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
            />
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
}: StackCardProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const place = placeCard({ index, isOpen, cardHeight })
  const { top, scale, opacity } = place
  const isBehind = isPile && isOpen == false && index > 0
  const [isHovered, setIsHovered] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const [cardShift] = useState(function createCardShift() {
    return new Animated.Value(0)
  })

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
        looks.card,
        isBehind && looks.behindCard,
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
        accessibilityState={pickOpenState(isPile && index == 0, isOpen)}
        focusable={isBehind == false}
        onAccessibilityAction={remove}
        onKeyDown={handleKeyDown}
        onPress={handlePress}
        ref={pressable}
        style={looks.face}
        tabIndex={pickTabIndex(isBehind)}
      >
        {notification.media}

        <View style={looks.words}>
          <View style={looks.titleRow}>
            <Text numberOfLines={1} style={looks.title}>
              {notification.title}
            </Text>
            {notification.time != null && (
              <Text style={looks.time}>{notification.time}</Text>
            )}
          </View>

          <Text numberOfLines={2} style={looks.description}>
            {notification.description}
          </Text>
        </View>
      </Pressable>

      {Platform.OS == 'web' && onRemove != null && isBehind == false && (
        <Pressable
          accessibilityLabel={`${removeLabel}: ${notification.title}`}
          accessibilityRole="button"
          hitSlop={6}
          onPress={removeByButton}
          style={[looks.remove, isCrossShown && looks.shownRemove]}
        >
          <CloseMark size={12} />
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

interface HeaderButtonProps {
  label: string
  onPress: () => void
}

function HeaderButton({ label, onPress }: HeaderButtonProps) {
  const looks = useLooks(describeLooks)

  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={8}
      onPress={onPress}
      style={looks.headerButton}
    >
      <Text style={looks.headerButtonLabel}>{label}</Text>
    </Pressable>
  )
}

const CARD_HEIGHT = 84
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
    return { expanded: isOpen }
  }

  return {}
}

function pickTabIndex(isBehind: boolean) {
  if (isBehind) {
    return -1
  }

  return 0
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      width: '100%',
      // The cards lie behind each other inside the pile, never behind the page.
      zIndex: 0,
    },
    header: {
      height: HEADER_HEIGHT - 8,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingStart: 4,
    },
    label: {
      flex: 1,
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
    },
    headerButton: {
      height: 28,
      justifyContent: 'center',
      paddingHorizontal: 10,
      borderRadius: 14,
      backgroundColor: design.secondary,
    },
    headerButtonLabel: {
      color: design.secondaryForeground,
      fontSize: 13,
      fontWeight: '500',
    },
    card: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
      boxShadow: '0 4px 14px rgba(0, 0, 0, 0.07)',
      ...scrollsUpAndDown,
      userSelect: 'none',
    },
    behindCard: {
      pointerEvents: 'none',
    },
    face: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 14,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
    },
    words: {
      flex: 1,
      minWidth: 0,
      gap: 1,
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: 8,
    },
    title: {
      flex: 1,
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
      lineHeight: 20,
    },
    time: {
      color: design.mutedForeground,
      fontSize: 12,
      fontVariant: ['tabular-nums'],
    },
    description: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 18,
    },
    remove: {
      position: 'absolute',
      top: -7,
      end: -7,
      width: 24,
      height: 24,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: 12,
      backgroundColor: design.background,
      opacity: 0,
      pointerEvents: 'none',
    },
    shownRemove: {
      opacity: 1,
      pointerEvents: 'auto',
    },
  })

  return looks
}

prepareLooks(describeLooks)
