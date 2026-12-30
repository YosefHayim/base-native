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
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { CAN_LEAVE_PAGE_ALIVE, FloatingPanel } from './floating-panel'
import {
  PANEL_GAP,
  type PanelAlign,
  type PanelSide,
} from './floating-panel-rules'

type CardMove = 'open' | 'close'

interface HoverCardShared {
  isOpen: boolean
  closeNow: () => void
  moveSoon: (move: CardMove) => void
  triggerRef: RefObject<ViewInstance | null>
}

interface HoverCardProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  openDelay?: number
  closeDelay?: number
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface HoverCardTriggerProps {
  children: ReactNode
  label?: string
  style?: StyleProp<ViewStyle>
}

interface HoverCardContentProps {
  children: ReactNode
  align?: PanelAlign
  side?: PanelSide
  sideOffset?: number
  style?: StyleProp<ViewStyle>
}

export function HoverCard({
  open,
  defaultOpen = false,
  onOpenChange,
  openDelay = 700,
  closeDelay = 300,
  children,
  style,
  entrance,
}: HoverCardProps) {
  const styles = useStyles(createStyles)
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
    <Entrance preset={entrance} style={[styles.root, style]}>
      <SharedHoverCard
        value={{ isOpen, closeNow, moveSoon: setNextMove, triggerRef }}
      >
        <View style={styles.root}>{children}</View>
      </SharedHoverCard>
    </Entrance>
  )
}

export function HoverCardTrigger({
  children,
  label,
  style,
}: HoverCardTriggerProps) {
  const styles = useStyles(createStyles)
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
      style={[styles.trigger, style]}
    >
      {children}
    </Pressable>
  )
}

export function HoverCardContent({
  children,
  align = 'center',
  side = 'bottom',
  sideOffset = PANEL_GAP,
  style,
}: HoverCardContentProps) {
  const styles = useStyles(createStyles)
  const { isOpen, closeNow, moveSoon, triggerRef } = useHoverCard()

  return (
    <FloatingPanel
      align={align}
      anchorRef={triggerRef}
      gap={sideOffset}
      isOpen={isOpen}
      isPageAlive={CAN_LEAVE_PAGE_ALIVE}
      onClose={closeNow}
      onEnter={function stayOpen() {
        moveSoon('open')
      }}
      onLeave={function closeSoon() {
        moveSoon('close')
      }}
      side={side}
      style={[styles.card, style]}
    >
      {children}
    </FloatingPanel>
  )
}

const CARD_WIDTH = 256

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    root: {
      alignItems: 'flex-start',
      alignSelf: 'flex-start',
    },
    trigger: {
      alignSelf: 'flex-start',
    },
    card: {
      width: CARD_WIDTH,
      padding: design.dialogGap,
    },
  })

  return styles
}

function useHoverCard(): HoverCardShared {
  const hoverCard = useContext(SharedHoverCard)

  if (hoverCard == null) {
    throw new Error('Hover card parts must sit inside HoverCard')
  }

  return hoverCard
}

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const SharedHoverCard = createContext<HoverCardShared | null>(null)

prepareStyles(createStyles)
