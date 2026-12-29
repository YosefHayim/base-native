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
  type TextStyle,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { CAN_LEAVE_PAGE_ALIVE, FloatingPanel } from './floating-panel'
import { PANEL_GAP, type PanelSide } from './floating-panel-rules'

interface TooltipShared {
  bubbleStyle: StyleProp<ViewStyle>
  isOpen: boolean
  changeOpen: (nextOpen: boolean) => void
  triggerRef: RefObject<ViewInstance | null>
}

interface TooltipProviderProps {
  delayDuration?: number
  children: ReactNode
}

interface TooltipProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface TooltipTriggerProps {
  children: ReactNode
  label?: string
  style?: StyleProp<ViewStyle>
}

interface TooltipContentProps {
  children: ReactNode
  side?: PanelSide
  sideOffset?: number
  style?: StyleProp<ViewStyle>
}

interface TooltipWordsProps {
  children: ReactNode
  style: TextStyle
}

function TooltipWords({ children, style }: TooltipWordsProps) {
  if (typeof children == 'string') {
    return <Text style={style}>{children}</Text>
  }

  return children
}

export function TooltipProvider({
  delayDuration = 0,
  children,
}: TooltipProviderProps) {
  return (
    <sharedDelay.Provider value={delayDuration}>
      {children}
    </sharedDelay.Provider>
  )
}

export function Tooltip({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  style,
  entrance,
}: TooltipProps) {
  const looks = useLooks(describeLooks)
  const triggerRef = useRef<ViewInstance | null>(null)
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )

  return (
    <Entrance preset={entrance} style={looks.root}>
      <sharedTooltip.Provider
        value={{ bubbleStyle: style, isOpen, changeOpen, triggerRef }}
      >
        {children}
      </sharedTooltip.Provider>
    </Entrance>
  )
}

export function TooltipTrigger({
  children,
  label,
  style,
}: TooltipTriggerProps) {
  const looks = useLooks(describeLooks)
  const delay = useContext(sharedDelay)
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
      style={[looks.root, style]}
    >
      <TooltipWords style={looks.triggerWords}>{children}</TooltipWords>
    </Pressable>
  )
}

export function TooltipContent({
  children,
  side = 'top',
  sideOffset = PANEL_GAP,
  style,
}: TooltipContentProps) {
  const looks = useLooks(describeLooks)
  const { bubbleStyle, isOpen, changeOpen, triggerRef } = useTooltip()

  return (
    <FloatingPanel
      align="center"
      anchorRef={triggerRef}
      gap={sideOffset}
      ignoresTouches
      isOpen={isOpen}
      isPageAlive={CAN_LEAVE_PAGE_ALIVE}
      onClose={function closeHint() {
        changeOpen(false)
      }}
      role="tooltip"
      side={side}
      style={[looks.card, bubbleStyle, style]}
    >
      <TooltipWords style={looks.tip}>{children}</TooltipWords>
    </FloatingPanel>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    root: {
      alignSelf: 'flex-start',
    },
    card: {
      borderRadius: design.radiusMedium,
      paddingHorizontal: design.fieldPaddingHorizontal,
      paddingVertical: design.captionGap,
    },
    tip: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    triggerWords: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return looks
}

function useTooltip(): TooltipShared {
  const tooltip = useContext(sharedTooltip)

  if (tooltip == null) {
    throw new Error('Tooltip parts must sit inside Tooltip')
  }

  return tooltip
}

const sharedDelay = createContext(0)

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const sharedTooltip = createContext<TooltipShared | null>(null)

prepareLooks(describeLooks)
