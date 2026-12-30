// How a tooltip works. How it looks is in tooltip.tsx.
import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'
import {
  Pressable,
  type StyleProp,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { useControlledOpen } from '../hooks/use-controlled-open'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { CAN_LEAVE_PAGE_ALIVE, FloatingPanel } from './floating-panel'
import { PANEL_GAP, type PanelSide } from './floating-panel-rules'

export interface TooltipProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export interface TooltipTriggerProps {
  children: ReactNode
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
  bubbleStyle: StyleProp<ViewStyle>
  isOpen: boolean
  changeOpen: (nextOpen: boolean) => void
  triggerRef: RefObject<ViewInstance | null>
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
    <Entrance preset={entrance} style={rootStyle}>
      <SharedTooltip
        value={{ bubbleStyle: style, isOpen, changeOpen, triggerRef }}
      >
        {children}
      </SharedTooltip>
    </Entrance>
  )
}

// Opens after the delay, on hover, focus or a held finger.
export function TooltipOpener({ children, label, style }: TooltipTriggerProps) {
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
  const { bubbleStyle, isOpen, changeOpen, triggerRef } = useTooltip()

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
      style={[cardStyle, bubbleStyle, style]}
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
