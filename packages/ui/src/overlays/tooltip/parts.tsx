// How a tooltip works. How it looks is in tooltip.tsx.
import {
  cloneElement,
  createContext,
  isValidElement,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'
import {
  type GestureResponderEvent,
  type PointerEvent,
  Pressable,
  type StyleProp,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { useControlledOpen } from '../../hooks/use-controlled-open'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import {
  CAN_LEAVE_PAGE_ALIVE,
  FloatingPanel,
} from '../floating-panel/floating-panel'
import { isFocusFromTab } from '../floating-panel/page'
import { PANEL_GAP, type PanelSide } from '../floating-panel/rules'

export interface TooltipProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
  // The box around the trigger. The bubble has its own on TooltipContent.
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export interface TooltipTriggerProps {
  children: ReactNode
  // The child is the control, such as a Button. The trigger adds no button.
  // It has to take onLongPress, which shows the hint to a finger.
  asChild?: boolean
  label?: string
  style?: StyleProp<ViewStyle>
}

export interface TooltipContentProps {
  children: ReactNode
  side?: PanelSide
  sideOffset?: number
  style?: StyleProp<ViewStyle>
}

interface TooltipStateProps extends TooltipProps {
  // The box around the button.
  rootStyle: StyleProp<ViewStyle>
}

interface TooltipBubbleProps extends TooltipContentProps {
  // The look of the bubble, under what the app gives.
  cardStyle: StyleProp<ViewStyle>
}

interface TooltipShared {
  isOpen: boolean
  changeOpen: (nextOpen: boolean) => void
  triggerRef: RefObject<ViewInstance | null>
}

interface LongPressable {
  onLongPress?: (event: GestureResponderEvent) => void
}

const SharedDelay = createContext(0)

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const SharedTooltip = createContext<TooltipShared | null>(null)

export function TooltipProvider({
  delayDuration = 0,
  children,
}: {
  delayDuration?: number
  children: ReactNode
}) {
  return <SharedDelay value={delayDuration}>{children}</SharedDelay>
}

export function TooltipState({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  style,
  rootStyle,
  entrance,
}: TooltipStateProps) {
  const triggerRef = useRef<ViewInstance | null>(null)
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )

  return (
    <Entrance preset={entrance} style={[rootStyle, style]}>
      <SharedTooltip value={{ isOpen, changeOpen, triggerRef }}>
        {children}
      </SharedTooltip>
    </Entrance>
  )
}

// Opens after the delay, on hover, focus or a held finger.
export function TooltipOpener({
  children,
  asChild = false,
  label,
  style,
}: TooltipTriggerProps) {
  const delay = useContext(SharedDelay)
  const { isOpen, changeOpen, triggerRef } = useTooltip()
  const [isWaiting, setIsWaiting] = useState(false)

  const openNow = useEffectEvent(function openNow() {
    setIsWaiting(false)
    changeOpen(true)
  })

  useEffect(
    function openAfterDelay() {
      if (isWaiting == false) {
        return
      }

      const waiting = setTimeout(function showHint() {
        openNow()
      }, delay)

      return function stopWaiting() {
        clearTimeout(waiting)
      }
    },
    [isWaiting, delay],
  )

  function openSoon() {
    if (isOpen) {
      return
    }

    if (delay == 0) {
      changeOpen(true)
      return
    }

    setIsWaiting(true)
  }

  function closeHint() {
    setIsWaiting(false)

    if (isOpen) {
      changeOpen(false)
    }
  }

  // Not after a press, and not when a closing menu gives the focus back.
  function openForTheTabKey() {
    if (isFocusFromTab()) {
      openSoon()
    }
  }

  // A browser also sends this for a finger, which has to stay first.
  function openForTheMouse({ nativeEvent }: PointerEvent) {
    if (nativeEvent.pointerType != 'touch') {
      openSoon()
    }
  }

  if (asChild) {
    if (isValidElement<LongPressable>(children) == false) {
      throw new Error('TooltipTrigger asChild needs one element inside')
    }

    // With a long press of its own, the child is not pressed when the finger
    // lifts after reading the hint.
    function openForTheHeldFinger(event: GestureResponderEvent) {
      if (isValidElement<LongPressable>(children)) {
        children.props.onLongPress?.(event)
      }

      setIsWaiting(false)
      changeOpen(true)
    }

    return (
      <View
        collapsable={false}
        onBlur={closeHint}
        onFocus={openForTheTabKey}
        onPointerDown={closeHint}
        onPointerEnter={openForTheMouse}
        onPointerLeave={closeHint}
        onTouchCancel={closeHint}
        onTouchEnd={closeHint}
        ref={triggerRef}
        style={style}
      >
        {cloneElement(children, { onLongPress: openForTheHeldFinger })}
      </View>
    )
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      // Android drops a layout-only box, so it could not be measured.
      collapsable={false}
      onBlur={closeHint}
      onFocus={openSoon}
      onHoverIn={openSoon}
      onHoverOut={closeHint}
      onPressIn={openSoon}
      onPressOut={closeHint}
      ref={triggerRef}
      style={style}
    >
      {children}
    </Pressable>
  )
}

export function TooltipBubble({
  children,
  side = 'top',
  sideOffset = PANEL_GAP,
  cardStyle,
  style,
}: TooltipBubbleProps) {
  const { isOpen, changeOpen, triggerRef } = useTooltip()

  function closeHint() {
    changeOpen(false)
  }

  return (
    <FloatingPanel
      align="center"
      anchorRef={triggerRef}
      gap={sideOffset}
      ignoresTouches
      isOpen={isOpen}
      isPageAlive={CAN_LEAVE_PAGE_ALIVE}
      onClose={closeHint}
      role="tooltip"
      side={side}
      style={[cardStyle, style]}
    >
      {children}
    </FloatingPanel>
  )
}

function useTooltip(): TooltipShared {
  const tooltip = useContext(SharedTooltip)

  if (tooltip == null) {
    throw new Error('Tooltip parts must sit inside Tooltip')
  }

  return tooltip
}
