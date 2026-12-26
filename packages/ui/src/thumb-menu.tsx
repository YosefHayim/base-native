import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  type KeyDownEvent,
  Modal,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type ViewInstance,
  type ViewProps,
  type ViewStyle,
} from 'react-native'

import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import {
  type Arc,
  NAME_HEIGHT,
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
  holdPageStill,
  readPageScroll,
  watchHeldClicks,
} from './thumb-menu-page'

export type { ThumbMenuAction }

const HOLD_MILLISECONDS = 350
const SCROLL_DISTANCE = 8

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

interface ThumbMenuProps {
  children: ReactNode
  actions: ThumbMenuAction[]
  onAction: (id: string) => void
  label: string
  menuLabel?: string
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

export function ThumbMenu(props: ThumbMenuProps) {
  const { children, actions, onAction, label, style } = props
  const { menuLabel = 'Actions', disabled = false } = props
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const screen = useWindowDimensions()

  const [menu, setMenu] = useState<FanMenu | ListMenu | null>(null)
  const [isButtonFocused, setIsButtonFocused] = useState(false)
  const frame = useRef<ViewInstance | null>(null)
  const touchStart = useRef<Point | null>(null)
  const holdTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const isHeldOpen = useRef(false)
  const openedByThisPress = useRef(false)

  // Kept the same function, so the fan takes focus once, when it appears.
  // Without this the modal hands focus to the last action, the risky one.
  const [focusFan] = useState(function createFanFocus() {
    return function focusAppearedFan(fan: ViewInstance | null) {
      fan?.focus()
    }
  })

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

  useEffect(function blockPressAfterHold() {
    return watchHeldClicks(frame.current, openedByThisPress)
  }, [])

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
      show({ x, y, width, height })
    })
  }

  function openFan(finger: Point, held: boolean) {
    isHeldOpen.current = held
    openedByThisPress.current = held

    measureThen(function showFan(place) {
      const arc = placeArc({ finger, screen, count: actions.length })

      setMenu({
        kind: 'fan',
        offer,
        place,
        finger,
        arc,
        held,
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
        clearTimeout(holdTimer.current)
        touchStart.current = null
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

  function lift(event: PagePoint) {
    clearTimeout(holdTimer.current)
    touchStart.current = null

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
    }
  }

  function showOpenMenu() {
    if (shownMenu == null) {
      return null
    }

    const { place } = shownMenu
    const lifted = {
      left: place.x,
      top: place.y,
      width: place.width,
      height: place.height,
    }

    return (
      <Modal
        onRequestClose={close}
        statusBarTranslucent
        transparent
        visible={true}
      >
        <Pressable accessible={false} onPress={close} style={looks.dim} />

        <View
          aria-hidden={true}
          pointerEvents="none"
          style={[looks.lifted, lifted]}
        >
          {children}
        </View>

        {showChoices(shownMenu)}
      </Modal>
    )
  }

  function showChoices(shown: FanMenu | ListMenu) {
    if (shown.kind == 'list') {
      const { place } = shown
      const height = actions.length * LIST_ROW_HEIGHT + LIST_PADDING * 2 + 2
      let top = place.y + place.height + 8

      if (top + height > screen.height) {
        top = Math.max(8, place.y - height - 8)
      }

      const left = Math.max(8, Math.min(place.x, screen.width - LIST_WIDTH - 8))

      return (
        <View style={[looks.floating, { left, top }]}>
          <ActionList actions={actions} label={label} onPick={pick} />
        </View>
      )
    }

    const highlighted = actions.find(function isHighlighted(action) {
      return action.id == shown.highlightedId
    })
    const namePlace = placeName({
      finger: shown.finger,
      arc: shown.arc,
      screenWidth: screen.width,
    })

    return (
      <View
        accessibilityLabel={label}
        accessibilityRole="menu"
        pointerEvents="box-none"
        ref={focusFan}
        style={StyleSheet.absoluteFill}
        tabIndex={-1}
      >
        <View
          pointerEvents="none"
          style={[
            looks.middle,
            { left: shown.finger.x - 7, top: shown.finger.y - 7 },
          ]}
        />

        {actions.map(function showDisc(action, index) {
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
              onHighlight={highlight}
              onPick={pick}
              to={discPlace}
            />
          )
        })}

        {highlighted != null && (
          <View pointerEvents="none" style={[looks.nameRow, namePlace]}>
            <Text numberOfLines={1} style={looks.name}>
              {highlighted.label}
            </Text>
          </View>
        )}
      </View>
    )
  }

  return (
    <View style={style} {...watchers}>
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
        style={looks.held}
        {...(Platform.OS == 'web' && webEvents)}
      >
        {children}
      </View>

      <Pressable
        accessibilityLabel={`${menuLabel}, ${label}`}
        accessibilityRole="button"
        accessibilityState={{ expanded: shownMenu != null, disabled }}
        disabled={disabled}
        onBlur={function hideButton() {
          setIsButtonFocused(false)
        }}
        onFocus={function showButton() {
          setIsButtonFocused(true)
        }}
        onPress={openList}
        style={[looks.button, isButtonFocused && looks.buttonShown]}
      >
        <Text style={[looks.dots, { color: theme.foreground }]}>•••</Text>
      </Pressable>

      {showOpenMenu()}
    </View>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    held: {
      cursor: 'auto',
      userSelect: 'none',
    },
    // Seen only by someone who walks to it with a keyboard.
    button: {
      position: 'absolute',
      top: 6,
      end: 6,
      width: 32,
      height: 24,
      borderRadius: theme.radiusMedium,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.background,
      opacity: 0,
      pointerEvents: 'none',
    },
    buttonShown: {
      opacity: 1,
      pointerEvents: 'auto',
      boxShadow: theme.panelShadow,
    },
    dots: {
      fontSize: 11,
      letterSpacing: 1,
    },
    dim: {
      ...StyleSheet.absoluteFill,
      backgroundColor: theme.scrim,
      cursor: 'auto',
    },
    lifted: {
      position: 'absolute',
      transform: [{ scale: 1.08 }],
      borderRadius: theme.radiusLarge,
      boxShadow: theme.dialogShadow,
      userSelect: 'none',
    },
    floating: {
      position: 'absolute',
    },
    middle: {
      position: 'absolute',
      width: 14,
      height: 14,
      borderRadius: 7,
      borderWidth: 2,
      borderColor: theme.background,
      // A second ring, so the mark shows on light and dark pictures alike.
      boxShadow: `0 0 0 1.5px ${theme.mutedForeground}`,
    },
    nameRow: {
      position: 'absolute',
      width: NAME_WIDTH,
      height: NAME_HEIGHT,
      alignItems: 'center',
    },
    name: {
      overflow: 'hidden',
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 999,
      backgroundColor: theme.foreground,
      color: theme.background,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
  })

  return looks
}

prepareLooks(describeLooks)
