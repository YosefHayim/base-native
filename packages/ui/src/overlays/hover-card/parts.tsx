// How a hover card works. How it looks is in hover-card.tsx.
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

import { useControlledOpen } from '../../hooks/use-controlled-open'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import {
  CAN_LEAVE_PAGE_ALIVE,
  FloatingPanel,
} from '../floating-panel/floating-panel'
import {
  PANEL_GAP,
  type PanelAlign,
  type PanelSide,
} from '../floating-panel/rules'

type CardMove = 'open' | 'close'

export interface HoverCardProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  openDelay?: number
  closeDelay?: number
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export interface HoverCardTriggerProps {
  children: ReactNode
  label?: string
  style?: StyleProp<ViewStyle>
}

export interface HoverCardContentProps {
  children: ReactNode
  align?: PanelAlign
  side?: PanelSide
  sideOffset?: number
  style?: StyleProp<ViewStyle>
}

interface HoverCardStateProps extends HoverCardProps {
  openDelay: number
  closeDelay: number
}

interface HoverCardShared {
  isOpen: boolean
  closeNow: () => void
  moveSoon: (move: CardMove) => void
  triggerRef: RefObject<ViewInstance | null>
}

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const SharedHoverCard = createContext<HoverCardShared | null>(null)

export function HoverCardState({
  open,
  defaultOpen = false,
  onOpenChange,
  openDelay,
  closeDelay,
  children,
  style,
  entrance,
}: HoverCardStateProps) {
  const triggerRef = useRef<ViewInstance | null>(null)
  const [nextMove, setNextMove] = useState<CardMove | null>(null)
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )

  const finishMove = useEffectEvent(function finishMove(move: CardMove) {
    const willBeOpen = move == 'open'

    setNextMove(null)

    if (willBeOpen != isOpen) {
      changeOpen(willBeOpen)
    }
  })

  // The mouse on its way into the card leaves the trigger for a moment.
  useEffect(
    function moveAfterDelay() {
      if (nextMove == null) {
        return
      }

      let delay = closeDelay

      if (nextMove == 'open') {
        delay = openDelay
      }

      const waiting = setTimeout(function moveNow() {
        finishMove(nextMove)
      }, delay)

      return function stopWaiting() {
        clearTimeout(waiting)
      }
    },
    [nextMove, openDelay, closeDelay],
  )

  function closeNow() {
    setNextMove(null)
    changeOpen(false)
  }

  return (
    <Entrance preset={entrance} style={style}>
      <SharedHoverCard
        value={{ isOpen, closeNow, moveSoon: setNextMove, triggerRef }}
      >
        {children}
      </SharedHoverCard>
    </Entrance>
  )
}

export function HoverCardOpener({
  children,
  label,
  style,
}: HoverCardTriggerProps) {
  const { isOpen, moveSoon, triggerRef } = useHoverCard()

  function openSoon() {
    moveSoon('open')
  }

  function closeSoon() {
    moveSoon('close')
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-expanded={isOpen}
      // Android drops a layout-only box, so it could not be measured.
      collapsable={false}
      onBlur={closeSoon}
      onFocus={openSoon}
      onHoverIn={openSoon}
      onHoverOut={closeSoon}
      onPressIn={openSoon}
      onPressOut={closeSoon}
      ref={triggerRef}
      style={style}
    >
      {children}
    </Pressable>
  )
}

export function HoverCardPanel({
  children,
  align = 'center',
  side = 'bottom',
  sideOffset = PANEL_GAP,
  style,
}: HoverCardContentProps) {
  const { isOpen, closeNow, moveSoon, triggerRef } = useHoverCard()

  function stayOpen() {
    moveSoon('open')
  }

  function closeSoon() {
    moveSoon('close')
  }

  return (
    <FloatingPanel
      align={align}
      anchorRef={triggerRef}
      gap={sideOffset}
      isOpen={isOpen}
      isPageAlive={CAN_LEAVE_PAGE_ALIVE}
      onClose={closeNow}
      onEnter={stayOpen}
      onLeave={closeSoon}
      side={side}
      style={style}
    >
      {children}
    </FloatingPanel>
  )
}

function useHoverCard(): HoverCardShared {
  const hoverCard = useContext(SharedHoverCard)

  if (hoverCard == null) {
    throw new Error('Hover card parts must sit inside HoverCard')
  }

  return hoverCard
}
