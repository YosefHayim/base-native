import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  type AccessibilityActionEvent,
  type KeyDownEvent,
  Modal,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewInstance,
  type ViewProps,
  type ViewStyle,
} from 'react-native'

import type { SomeWords } from '../design/language'
import { readStatusBarHeight, useModalSize } from '../device/status-bar-height'
import { useHeldFinger } from '../hooks/use-held-finger'
import { useWords } from '../hooks/use-words'
import { Text } from '../words-and-labels/text'
import {
  type Arc,
  DISC_SIZE,
  NAME_WIDTH,
  type Point,
  pickSlot,
  placeArc,
  placeName,
} from './thumb-menu-arc'
import { FanDisc, type ThumbMenuAction } from './thumb-menu-disc'
import {
  ActionList,
  LIST_PADDING,
  LIST_ROW_HEIGHT,
  LIST_WIDTH,
} from './thumb-menu-list'
import {
  holdBackPresses,
  holdPageStill,
  readPageScroll,
  readStyleLeft,
  watchHeldClicks,
} from './thumb-menu-page-events'
import { englishThumbMenuWords, type ThumbMenuWords } from './thumb-menu-words'

interface Place {
  x: number
  y: number
  width: number
  height: number
}

interface FanMenu {
  kind: 'fan'
  offer: string
  place: Place
  finger: Point
  arc: Arc
  // True while the finger that opened it is still down.
  held: boolean
  highlightedId: string | null
}

interface ListMenu {
  kind: 'list'
  offer: string
  place: Place
}

export interface ThumbMenuProps {
  children: ReactNode
  actions: ThumbMenuAction[]
  onAction: (id: string) => void
  label: string
  words?: SomeWords<ThumbMenuWords>
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface PagePoint {
  nativeEvent: { pageX: number; pageY: number }
}

interface RightClick {
  clientX: number
  clientY: number
  preventDefault: () => void
}

interface ThumbMenuSetup extends Omit<ThumbMenuProps, 'children' | 'style'> {
  held: ReactNode
  frame: RefObject<ViewInstance | null>
  openedByThisPress: RefObject<boolean>
}

function useThumbMenuState({
  held,
  actions,
  onAction,
  label,
  words: passedWords,
  disabled = false,
  frame,
  openedByThisPress,
}: ThumbMenuSetup) {
  const words = useWords('thumbMenu', englishThumbMenuWords, passedWords)
  const screen = useModalSize()

  const [menu, setMenu] = useState<FanMenu | ListMenu | null>(null)
  const touchStart = useRef<Point | null>(null)
  const holdTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const isHeldOpen = useRef(false)

  const actionIds = actions.map(function readId(action) {
    return action.id
  })
  const offer = [label, disabled, ...actionIds].join('\n')

  // Actions the person hasn't seen must never run, so a menu made for another
  // offer is as good as closed.
  let shownMenu: FanMenu | ListMenu | null = null

  if (menu?.offer == offer) {
    shownMenu = menu
  }

  // Forgotten for good, so it doesn't return if the old offer comes back.
  if (menu != null && shownMenu == null) {
    setMenu(null)
  }

  function close() {
    clearTimeout(holdTimer.current)
    touchStart.current = null
    isHeldOpen.current = false
    setMenu(null)
  }

  useEffect(
    function blockPressAfterHold() {
      return watchHeldClicks(frame.current, openedByThisPress)
    },
    [frame, openedByThisPress],
  )

  // A busy phone can hand over two presses before the menu is drawn closed.
  const hasPicked = useRef(false)

  useEffect(function acceptTheNextPick() {
    hasPicked.current = false
  })

  useEffect(function stopHoldWhenGone() {
    return function stopHold() {
      clearTimeout(holdTimer.current)
    }
  }, [])

  const isFingerDown = shownMenu?.kind == 'fan' && shownMenu.held

  useEffect(
    function keepPageStillWhileSliding() {
      if (isFingerDown == false) {
        return undefined
      }

      return holdPageStill()
    },
    [isFingerDown],
  )

  function measureThen(show: (place: Place) => void) {
    frame.current?.measureInWindow(function showAt(x, y, width, height) {
      show({ x, y: y + readStatusBarHeight(), width, height })
    })
  }

  function openFan(finger: Point, isHeld: boolean) {
    isHeldOpen.current = isHeld
    openedByThisPress.current = isHeld

    measureThen(function showFan(place) {
      // The finger can lift before the place is known.
      if (isHeld && isHeldOpen.current == false) {
        return
      }

      const arc = placeArc({ finger, screen, count: actions.length })

      setMenu({
        kind: 'fan',
        offer,
        place,
        finger,
        arc,
        held: isHeld,
        highlightedId: null,
      })
    })
  }

  function openList() {
    measureThen(function showList(place) {
      setMenu({ kind: 'list', offer, place })
    })
  }

  function pick(id: string) {
    if (hasPicked.current) {
      return
    }

    hasPicked.current = true
    close()
    onAction(id)
  }

  function highlight(id: string) {
    setMenu(function markAction(shown) {
      if (shown?.kind != 'fan') {
        return shown
      }

      return { ...shown, highlightedId: id }
    })
  }

  function readFinger(event: PagePoint): Point {
    const scroll = readPageScroll()
    const { pageX, pageY } = event.nativeEvent

    return { x: pageX - scroll.x, y: pageY - scroll.y }
  }

  function readActionUnder(event: PagePoint) {
    if (shownMenu?.kind != 'fan') {
      return null
    }

    const slot = pickSlot(shownMenu.arc, shownMenu.finger, readFinger(event))

    if (slot == null) {
      return null
    }

    const action = actions[slot]

    if (action == null) {
      return null
    }

    return action.id
  }

  // Asked on the way down, before a child takes the touch. Saying no leaves a
  // tap to the child, while the hold is timed here.
  function startHold(event: PagePoint) {
    openedByThisPress.current = false

    if (disabled) {
      return false
    }

    const finger = readFinger(event)

    touchStart.current = finger
    clearTimeout(holdTimer.current)

    holdTimer.current = setTimeout(function openAfterHold() {
      openFan(finger, true)
    }, HOLD_MILLISECONDS)

    return false
  }

  // Movement and lift are watched from outside, so they arrive even while a
  // child holds the touch.
  function follow(event: PagePoint) {
    if (isHeldOpen.current == false) {
      const moved = readFinger(event)
      const start = touchStart.current

      if (start == null) {
        return
      }

      const distance = Math.hypot(moved.x - start.x, moved.y - start.y)

      // A finger that moves before the hold is over wants to scroll.
      if (distance > SCROLL_DISTANCE) {
        forgetHold()
      }

      return
    }

    const highlightedId = readActionUnder(event)

    setMenu(function markAction(shown) {
      if (shown?.kind != 'fan' || shown.highlightedId == highlightedId) {
        return shown
      }

      return { ...shown, highlightedId }
    })
  }

  function forgetHold() {
    clearTimeout(holdTimer.current)
    touchStart.current = null
  }

  function lift(event: PagePoint) {
    forgetHold()

    // A phone has already offered the child its press. In a browser the click
    // that must be stopped is still to come.
    if (Platform.OS != 'web') {
      openedByThisPress.current = false
    }

    if (isHeldOpen.current == false) {
      return
    }

    const id = readActionUnder(event)

    close()

    if (id != null) {
      onAction(id)
    }
  }

  function openByRightClick(click: RightClick) {
    click.preventDefault()

    // A long touch also asks for the page's menu. The hold already answers it.
    if (disabled || touchStart.current != null) {
      return
    }

    openFan({ x: click.clientX, y: click.clientY }, false)
  }

  function openByMenuKey(event: KeyDownEvent) {
    const { key, shiftKey } = event.nativeEvent

    openedByThisPress.current = false

    if (key != 'ContextMenu' && (key != 'F10' || shiftKey != true)) {
      return
    }

    event.preventDefault()
    openList()
  }

  function runSpokenAction(event: AccessibilityActionEvent) {
    onAction(event.nativeEvent.actionName)
  }

  const spokenActions = actions.map(function describeAction(action) {
    return { name: action.id, label: action.label }
  })

  const webEvents = {
    onContextMenu: openByRightClick,
    onKeyDown: openByMenuKey,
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
      // A mouse that drags away is no longer followed, so it can't be a hold.
      onPointerLeave: forgetHold,
    }
  }

  const { contentTouches, frameTouches } = useHeldFinger({
    isHeldOpen: function isOpenedByHold() {
      return isHeldOpen.current
    },
    onLose: close,
  })

  function readLeft(left: number, width: number) {
    return readStyleLeft({ left, width, screenWidth: screen.width })
  }

  return {
    held,
    actions,
    label,
    disabled,
    words,
    screen,
    shownMenu,
    spokenActions,
    runSpokenAction,
    startHold,
    webEvents,
    watchers,
    contentTouches,
    frameTouches,
    openList,
    close,
    pick,
    highlight,
    readLeft,
  }
}

const Menu = createContext<ReturnType<typeof useThumbMenuState> | null>(null)

function useMenu() {
  const menu = useContext(Menu)

  if (menu == null) {
    throw new Error('This part belongs inside a ThumbMenuBox.')
  }

  return menu
}

interface ThumbMenuBoxProps extends Omit<ThumbMenuProps, 'children'> {
  // What is held to open the menu.
  held: ReactNode
  heldStyle: StyleProp<ViewStyle>
  children: ReactNode
}

export function ThumbMenuBox({
  heldStyle,
  children,
  style,
  ...settings
}: ThumbMenuBoxProps) {
  // The two refs stay here, so what the other parts share holds none.
  const frame = useRef<ViewInstance | null>(null)
  const openedByThisPress = useRef(false)
  const menu = useThumbMenuState({ ...settings, frame, openedByThisPress })

  return (
    <View style={style} {...menu.watchers} {...menu.frameTouches}>
      <View
        accessibilityActions={menu.spokenActions}
        accessibilityLabel={menu.label}
        onAccessibilityAction={menu.runSpokenAction}
        {...menu.contentTouches}
        onStartShouldSetResponder={function takeTouch() {
          return menu.disabled == false
        }}
        onStartShouldSetResponderCapture={menu.startHold}
        ref={frame}
        style={heldStyle}
        {...(Platform.OS == 'web' && menu.webEvents)}
      >
        {holdBackPresses(menu.held, openedByThisPress)}
      </View>

      <Menu.Provider value={menu}>{children}</Menu.Provider>
    </View>
  )
}

interface ThumbMenuKeyButtonProps {
  children: ReactNode
  style: StyleProp<ViewStyle>
  shownStyle: StyleProp<ViewStyle>
}

// Opens the actions as a list, for a keyboard or a screen reader.
export function ThumbMenuKeyButton({
  children,
  style,
  shownStyle,
}: ThumbMenuKeyButtonProps) {
  const menu = useMenu()
  const [isButtonFocused, setIsButtonFocused] = useState(false)

  return (
    <Pressable
      accessibilityLabel={`${menu.words.actions}, ${menu.label}`}
      accessibilityRole="button"
      aria-expanded={menu.shownMenu != null}
      aria-disabled={menu.disabled}
      disabled={menu.disabled}
      onBlur={function hideButton() {
        setIsButtonFocused(false)
      }}
      onFocus={function showButton() {
        setIsButtonFocused(true)
      }}
      onPress={menu.openList}
      style={[style, isButtonFocused && shownStyle]}
    >
      {children}
    </Pressable>
  )
}

interface ThumbMenuOpenProps {
  children: ReactNode
  dimStyle: StyleProp<ViewStyle>
  liftedStyle: StyleProp<ViewStyle>
}

// The dimmed screen, the held thing lifted above it, and the choices.
export function ThumbMenuOpen({
  children,
  dimStyle,
  liftedStyle,
}: ThumbMenuOpenProps) {
  const menu = useMenu()

  if (menu.shownMenu == null) {
    return null
  }

  const { place } = menu.shownMenu
  const lifted = {
    left: menu.readLeft(place.x, place.width),
    top: place.y,
    width: place.width,
    height: place.height,
  }

  return (
    <Modal
      navigationBarTranslucent
      onRequestClose={menu.close}
      statusBarTranslucent
      transparent
      visible={true}
    >
      <Pressable accessible={false} onPress={menu.close} style={dimStyle} />

      <View
        aria-hidden={true}
        pointerEvents="none"
        style={[liftedStyle, lifted]}
      >
        {menu.held}
      </View>

      {children}
    </Modal>
  )
}

export function ThumbMenuList({ style }: { style: StyleProp<ViewStyle> }) {
  const menu = useMenu()

  if (menu.shownMenu?.kind != 'list') {
    return null
  }

  const { place } = menu.shownMenu
  const { screen, actions } = menu
  const height = actions.length * LIST_ROW_HEIGHT + LIST_PADDING * 2 + 2
  let top = place.y + place.height + 8

  if (top + height > screen.height) {
    top = Math.max(8, place.y - height - 8)
  }

  const furthest = screen.width - LIST_WIDTH - 8
  const listLeft = Math.max(8, Math.min(place.x, furthest))
  const left = menu.readLeft(listLeft, LIST_WIDTH)

  return (
    <View style={[style, { left, top }]}>
      <ActionList actions={actions} label={menu.label} onPick={menu.pick} />
    </View>
  )
}

interface ThumbMenuFanProps {
  // The mark where the finger is.
  middleStyle: StyleProp<ViewStyle>
  middleSize: number
  nameRowStyle: StyleProp<ViewStyle>
  nameStyle: StyleProp<TextStyle>
}

export function ThumbMenuFan({
  middleStyle,
  middleSize,
  nameRowStyle,
  nameStyle,
}: ThumbMenuFanProps) {
  const menu = useMenu()

  if (menu.shownMenu?.kind != 'fan') {
    return null
  }

  const shown = menu.shownMenu
  const highlighted = menu.actions.find(function isHighlighted(action) {
    return action.id == shown.highlightedId
  })
  const name = placeName({
    finger: shown.finger,
    arc: shown.arc,
    screenWidth: menu.screen.width,
  })
  const namePlace = {
    top: name.top,
    left: menu.readLeft(name.left, NAME_WIDTH),
  }
  const middlePlace = {
    top: shown.finger.y - middleSize / 2,
    left: menu.readLeft(shown.finger.x - middleSize / 2, middleSize),
  }

  return (
    <View
      accessibilityLabel={menu.label}
      accessibilityRole="menu"
      pointerEvents="box-none"
      ref={focusAppearedFan}
      style={StyleSheet.absoluteFill}
      tabIndex={-1}
    >
      <View pointerEvents="none" style={[middleStyle, middlePlace]} />

      {menu.actions.map(function showDisc(action, index) {
        const discPlace = shown.arc.places[index]

        if (discPlace == null) {
          return null
        }

        return (
          <FanDisc
            action={action}
            from={shown.finger}
            highlighted={action.id == shown.highlightedId}
            key={action.id}
            left={menu.readLeft(discPlace.x - DISC_SIZE / 2, DISC_SIZE)}
            onHighlight={menu.highlight}
            onPick={menu.pick}
            to={discPlace}
          />
        )
      })}

      {highlighted != null && (
        <View pointerEvents="none" style={[nameRowStyle, namePlace]}>
          <Text numberOfLines={1} style={nameStyle}>
            {highlighted.label}
          </Text>
        </View>
      )}
    </View>
  )
}

// The same function every time, so the fan takes focus once, when it appears.
// Without this the modal hands focus to the last action, the risky one.
function focusAppearedFan(fan: ViewInstance | null) {
  fan?.focus()
}

const HOLD_MILLISECONDS = 350
const SCROLL_DISTANCE = 8
