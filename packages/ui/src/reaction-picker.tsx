import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  I18nManager,
  type KeyDownEvent,
  Modal,
  Platform,
  type PointerEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewProps,
  type ViewStyle,
} from 'react-native'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { useDirection } from './direction'
import { EmojiPicker } from './emoji-picker'
import { Entrance } from './entrance'
import { Icon } from './icon'
import { ReactionCounts } from './reaction-picker-counts'
import {
  FlyingReaction,
  type ReactionChoice,
  ReactionRow,
} from './reaction-picker-row'
import {
  giveReaction,
  pickSlot,
  placePanelTop,
  placeRow,
  type ReactionCount,
  type RowPlace,
  readSlotMiddle,
  SCREEN_MARGIN,
  SLOT_SIZE,
} from './reaction-picker-rules'
import { readStatusBarHeight, useModalSize } from './status-bar-height'
import {
  holdBackPresses,
  holdPageStill,
  readPageScroll,
  readStyleLeft,
  watchHeldClicks,
} from './thumb-menu-page'
import { useReducedMotion } from './use-reduced-motion'
import { useWords } from './use-words'

export type { ReactionChoice, ReactionCount }

interface Point {
  x: number
  y: number
}

interface OpenPicker {
  message: Point & { width: number; height: number }
  row: RowPlace
  isWholeChoice: boolean
}

interface Flight {
  emoji: string
  from: Point
  to: Point | null
}

interface PagePoint {
  nativeEvent: { pageX: number; pageY: number }
}

interface ReactionPickerProps {
  children: ReactNode
  label: string
  align?: 'start' | 'end'
  value?: readonly ReactionCount[]
  defaultValue?: readonly ReactionCount[]
  onValueChange?: (counts: ReactionCount[], emoji: string) => void
  reactions?: readonly ReactionChoice[]
  // The moments small ticks in the hand belong to.
  onHighlight?: (emoji: string) => void
  reactLabel?: string
  moreLabel?: string
  mineLabel?: string
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

export function ReactionPicker({
  children,
  label,
  align = 'start',
  value,
  defaultValue = NO_COUNTS,
  onValueChange,
  reactions,
  onHighlight,
  reactLabel,
  moreLabel,
  mineLabel,
  disabled = false,
  style,
}: ReactionPickerProps) {
  const words = useWords('reactionPicker', englishWords, {
    react: reactLabel,
    moreReactions: moreLabel,
    yours: mineLabel,
  })
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const screen = useModalSize()
  const direction = useDirection()
  const isRightToLeft = useIsRightToLeft()
  const isMotionReduced = useReducedMotion()

  const [storedCounts, setStoredCounts] = useState(defaultValue)
  const [picker, setPicker] = useState<OpenPicker | null>(null)
  const [highlightedSlot, setHighlightedSlot] = useState<number | null>(null)
  const [isFingerDown, setIsFingerDown] = useState(false)
  const [flight, setFlight] = useState<Flight | null>(null)
  const [landedEmoji, setLandedEmoji] = useState<string | null>(null)
  const [isButtonShown, setIsButtonShown] = useState(false)

  const frame = useRef<ViewInstance | null>(null)
  const landingPlace = useRef<ViewInstance | null>(null)
  const touchStart = useRef<Point | null>(null)
  const holdTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const isHeldOpen = useRef(false)
  const openedByThisPress = useRef(false)
  const isDimPressed = useRef(false)

  const counts = value ?? storedCounts
  const mostChoices = Math.floor((screen.width - 28) / SLOT_SIZE) - 1
  const usualReactions = [
    { emoji: '👍', label: words.yes },
    { emoji: '❤️', label: words.loveIt },
    { emoji: '😂', label: words.funny },
    { emoji: '😮', label: words.wow },
    { emoji: '😢', label: words.sad },
    { emoji: '🙏', label: words.thankYou },
  ]
  const offeredReactions = reactions ?? usualReactions
  const choices = offeredReactions.slice(0, mostChoices)
  const mineReaction = counts.find(function isMine(reaction) {
    return reaction.mine == true
  })

  useEffect(function blockPressAfterHold() {
    return watchHeldClicks(frame.current, openedByThisPress)
  }, [])

  useEffect(function stopHoldWhenGone() {
    return function stopHold() {
      clearTimeout(holdTimer.current)
    }
  }, [])

  useEffect(
    function keepPageStillWhileSliding() {
      if (isFingerDown == false) {
        return undefined
      }

      return holdPageStill()
    },
    [isFingerDown],
  )

  // The new count is drawn first, unseen, so the reaction flies to its true
  // place even when the messages around it have moved.
  useEffect(
    function aimAtTheCount() {
      if (flight == null || flight.to != null) {
        return
      }

      if (landingPlace.current == null) {
        setFlight(null)
        setPicker(null)
        return
      }

      landingPlace.current.measureInWindow(function aim(x, y, width, height) {
        const top = y + readStatusBarHeight()
        const to = { x: x + width / 2, y: top + height / 2 }

        setFlight({ ...flight, to })
      })
    },
    [flight],
  )

  const [land] = useState(function createLanding() {
    return function landOnMessage() {
      setFlight(null)
      setPicker(null)
    }
  })

  function open(isHeld: boolean) {
    isHeldOpen.current = isHeld
    openedByThisPress.current = isHeld
    isDimPressed.current = false
    setLandedEmoji(null)
    setHighlightedSlot(null)

    frame.current?.measureInWindow(function openAt(x, y, width, height) {
      // The finger can lift before the place is known.
      if (isHeld && isHeldOpen.current == false) {
        return
      }

      const message = { x, y: y + readStatusBarHeight(), width, height }
      const row = placeRow({
        message,
        screen,
        slotCount: choices.length + 1,
        isAtRightEdge: (align == 'end') != isRightToLeft,
        isRightToLeft,
      })

      setIsFingerDown(isHeld)
      setPicker({ message, row, isWholeChoice: false })
    })
  }

  function openByButton() {
    open(false)
  }

  function close() {
    forgetHold()
    isHeldOpen.current = false
    setIsFingerDown(false)
    setPicker(null)
  }

  function give(emoji: string) {
    const nextCounts = giveReaction(counts, emoji)

    setStoredCounts(nextCounts)
    onValueChange?.(nextCounts, emoji)
  }

  function giveFrom(emoji: string, from: Point) {
    const isTakenBack = mineReaction?.emoji == emoji

    give(emoji)

    if (isTakenBack || isMotionReduced) {
      close()
      return
    }

    setLandedEmoji(emoji)
    setFlight({ emoji, from, to: null })
  }

  function pick(slot: number) {
    if (picker == null || flight != null) {
      return
    }

    const choice = choices[slot]

    if (choice == null) {
      setPicker({ ...picker, isWholeChoice: true })
      return
    }

    const { row } = picker

    giveFrom(choice.emoji, { x: readSlotMiddle(row, slot), y: row.top + 12 })
  }

  function highlight(slot: number | null) {
    if (slot == highlightedSlot) {
      return
    }

    setHighlightedSlot(slot)

    if (slot != null) {
      onHighlight?.(choices[slot]?.emoji ?? words.moreReactions)
    }
  }

  function readFinger(event: PagePoint): Point {
    const scroll = readPageScroll()
    const { pageX, pageY } = event.nativeEvent

    return { x: pageX - scroll.x, y: pageY - scroll.y }
  }

  // Asked on the way down, before a child takes the touch. Saying no leaves a
  // tap to the child, while the hold is timed here.
  function startHold(event: PagePoint) {
    openedByThisPress.current = false

    if (disabled || picker != null) {
      return false
    }

    touchStart.current = readFinger(event)
    clearTimeout(holdTimer.current)

    holdTimer.current = setTimeout(function openAfterHold() {
      open(true)
    }, HOLD_MILLISECONDS)

    return false
  }

  function forgetHold() {
    clearTimeout(holdTimer.current)
    touchStart.current = null
  }

  function follow(event: PagePoint) {
    const finger = readFinger(event)

    if (isHeldOpen.current && picker != null) {
      highlight(pickSlot(picker.row, finger))
      return
    }

    const start = touchStart.current

    if (start == null) {
      return
    }

    // A finger that moves before the hold is over wants to scroll or to reply.
    if (Math.hypot(finger.x - start.x, finger.y - start.y) > SCROLL_DISTANCE) {
      forgetHold()
    }
  }

  // Lifted on a reaction it is given. Lifted anywhere else the row stays, for
  // somebody who would rather tap.
  function lift(event: PagePoint) {
    forgetHold()

    if (Platform.OS != 'web') {
      openedByThisPress.current = false
    }

    if (isHeldOpen.current == false) {
      return
    }

    isHeldOpen.current = false
    setIsFingerDown(false)

    if (picker == null) {
      return
    }

    const slot = pickSlot(picker.row, readFinger(event))

    if (slot != null) {
      pick(slot)
    }
  }

  function openByRightClick(click: { preventDefault: () => void }) {
    click.preventDefault()

    // A long touch also asks for the page's menu. The hold already answers it.
    if (disabled || touchStart.current != null || isHeldOpen.current) {
      return
    }

    open(false)
  }

  function openByMenuKey(event: KeyDownEvent) {
    if (event.nativeEvent.key == 'ContextMenu' && disabled == false) {
      event.preventDefault()
      open(false)
    }
  }

  function runSpokenAction(event: AccessibilityActionEvent) {
    give(event.nativeEvent.actionName)
  }

  function showButton() {
    setIsButtonShown(true)
  }

  function showButtonToMouse(event: PointerEvent) {
    if (event.nativeEvent.pointerType == 'mouse') {
      showButton()
    }
  }

  function rememberDimPress() {
    isDimPressed.current = true
  }

  // The click that ends the hold can land on the dimmed page. Only a press that
  // also began there closes the row.
  function closeByDimPress() {
    if (isDimPressed.current) {
      close()
    }
  }

  function hideButton() {
    setIsButtonShown(false)
  }

  function leaveByMouse() {
    hideButton()

    // A mouse that drags away is no longer followed, so it can't be a hold.
    forgetHold()
  }

  let watchers: ViewProps = {
    onTouchMove: follow,
    onTouchEnd: lift,
    onTouchCancel: close,
  }

  if (Platform.OS == 'web') {
    watchers = {
      onPointerMove: follow,
      onPointerUp: lift,
      onPointerCancel: close,
      onPointerEnter: showButtonToMouse,
      onPointerLeave: leaveByMouse,
    }
  }

  const webEvents = {
    onContextMenu: openByRightClick,
    onKeyDown: openByMenuKey,
  }

  const spokenActions = choices.map(function describeAction(choice) {
    return { name: choice.emoji, label: `${words.react}: ${choice.label}` }
  })

  function readLeft(left: number, width: number) {
    return readStyleLeft({ left, width, screenWidth: screen.width })
  }

  function showPicker({ message, row, isWholeChoice }: OpenPicker) {
    const isLeaving = flight != null
    const liftedPlace = {
      left: readLeft(message.x, message.width),
      top: message.y,
      width: message.width,
    }

    return (
      <Modal
        navigationBarTranslucent
        onRequestClose={close}
        statusBarTranslucent
        transparent
        visible={true}
      >
        {isLeaving == false && (
          <>
            <Entrance preset="fade" style={StyleSheet.absoluteFill}>
              <Pressable
                accessible={false}
                onPress={closeByDimPress}
                onPressIn={rememberDimPress}
                style={looks.dim}
                tabIndex={-1}
              />
            </Entrance>

            <View
              aria-hidden={true}
              dir={direction}
              pointerEvents="none"
              style={[looks.lifted, liftedPlace]}
            >
              {children}
            </View>
          </>
        )}

        {isLeaving == false && isWholeChoice == false && (
          <ReactionRow
            choices={choices}
            highlightedSlot={highlightedSlot}
            label={label}
            left={readLeft(row.left, row.width)}
            mineEmoji={mineReaction?.emoji}
            moreLabel={words.moreReactions}
            onHighlight={highlight}
            onPick={pick}
            place={row}
            takesFocus={isFingerDown == false}
          />
        )}

        {isLeaving == false && isWholeChoice && showWholeChoice(row)}

        {flight?.to != null && (
          <FlyingReaction
            emoji={flight.emoji}
            from={flight.from}
            onLand={land}
            readLeft={readLeft}
            to={flight.to}
          />
        )}
      </Modal>
    )
  }

  function showWholeChoice(row: RowPlace) {
    const width = Math.min(screen.width - SCREEN_MARGIN * 2, PANEL_WIDTH)
    const furthestLeft = screen.width - width - SCREEN_MARGIN
    const panelLeft = Math.min(row.left, furthestLeft)
    const top = placePanelTop({ row, screen, panelHeight: PANEL_HEIGHT })

    function giveFromPanel(emoji: string) {
      giveFrom(emoji, { x: panelLeft + width / 2, y: top + PANEL_HEIGHT / 2 })
    }

    return (
      <Entrance
        preset="grow"
        style={[looks.panel, { left: readLeft(panelLeft, width), top, width }]}
      >
        <View dir={direction}>
          <EmojiPicker onValueChange={giveFromPanel} />
        </View>
      </Entrance>
    )
  }

  return (
    <View style={[looks.outside, style]} {...watchers}>
      <View
        accessibilityActions={spokenActions}
        accessibilityLabel={label}
        onAccessibilityAction={runSpokenAction}
        onMoveShouldSetResponderCapture={function takeOverFromChild() {
          return isHeldOpen.current
        }}
        onResponderTerminate={close}
        onResponderTerminationRequest={function giveTouchToScrolling() {
          return isHeldOpen.current == false
        }}
        onStartShouldSetResponder={function takeTouch() {
          return disabled == false
        }}
        onStartShouldSetResponderCapture={startHold}
        ref={frame}
        style={looks.message}
        {...(Platform.OS == 'web' && webEvents)}
      >
        {holdBackPresses(children, openedByThisPress)}
      </View>

      <Pressable
        accessibilityLabel={`${words.react}, ${label}`}
        accessibilityRole="button"
        accessibilityState={{ expanded: picker != null, disabled }}
        disabled={disabled}
        onBlur={hideButton}
        onFocus={showButton}
        onPress={openByButton}
        style={[
          looks.button,
          align == 'start' && looks.buttonAtEnd,
          align == 'end' && looks.buttonAtStart,
          isButtonShown && disabled == false && looks.buttonShown,
        ]}
      >
        <Icon color={design.mutedForeground} name="smile" width={20} />
      </Pressable>

      <ReactionCounts
        align={align}
        counts={counts}
        disabled={disabled}
        flyingEmoji={flight?.emoji ?? null}
        landedEmoji={landedEmoji}
        landingPlace={landingPlace}
        mineLabel={words.yours}
        onPress={give}
      />

      {picker != null && showPicker(picker)}
    </View>
  )
}

const HOLD_MILLISECONDS = 320
const SCROLL_DISTANCE = 8
const PANEL_WIDTH = 340
const PANEL_HEIGHT = 384
const BUTTON_SIZE = 36
const NO_COUNTS: readonly ReactionCount[] = []

const englishWords = {
  // Only heard, with a screen reader.
  react: 'React',
  moreReactions: 'More reactions',
  yours: 'yours',
  yes: 'Yes',
  loveIt: 'Love it',
  funny: 'Funny',
  wow: 'Wow',
  sad: 'Sad',
  thankYou: 'Thank you',
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
  interface WordsOfControls {
    reactionPicker: typeof englishWords
  }
}

// A phone follows its own language, the web follows the DirectionProvider.
function useIsRightToLeft(): boolean {
  const direction = useDirection()

  if (Platform.OS == 'web') {
    return direction == 'rtl'
  }

  return I18nManager.getConstants().isRTL
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    outside: {
      alignSelf: 'stretch',
    },
    message: {
      cursor: 'auto',
      userSelect: 'none',
    },
    // Seen by a mouse over the message, or by somebody who walks to it with a
    // keyboard. A finger holds the message instead.
    button: {
      position: 'absolute',
      top: 4,
      width: BUTTON_SIZE,
      height: BUTTON_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: BUTTON_SIZE / 2,
      backgroundColor: design.background,
      opacity: 0,
      pointerEvents: 'none',
    },
    buttonAtStart: {
      start: 0,
    },
    buttonAtEnd: {
      end: 0,
    },
    buttonShown: {
      opacity: 1,
      pointerEvents: 'auto',
    },
    dim: {
      flex: 1,
      backgroundColor: design.scrim,
      cursor: 'auto',
    },
    lifted: {
      position: 'absolute',
      userSelect: 'none',
    },
    panel: {
      position: 'absolute',
      borderRadius: design.radiusExtraLarge,
      boxShadow: design.panelShadow,
    },
  })

  return looks
}

prepareLooks(describeLooks)
