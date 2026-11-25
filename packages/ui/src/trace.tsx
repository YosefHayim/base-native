import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react'
import {
  Animated,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from './collapsible'
import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

type TraceLineStatus = 'running' | 'error' | 'pending'

type TraceInk = (typeof looks)['quietInk'] | (typeof looks)['errorInk']

interface TraceLineLook {
  ink: TraceInk
  isFaded: boolean
}

interface TraceOpenFlags {
  isOpen: boolean
}

interface TraceProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface TraceLineProps {
  children: ReactNode
  status?: TraceLineStatus
  style?: StyleProp<ViewStyle>
}

interface TraceIconProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface TraceTitleProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface TraceDescriptionProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface TraceCollapsibleShared {
  children: ReactNode
  defaultOpen?: boolean
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface TraceCollapsibleControlled extends TraceCollapsibleShared {
  open: boolean
  onOpenChange: (open: boolean) => void
}

interface TraceCollapsibleUncontrolled extends TraceCollapsibleShared {
  onOpenChange?: (open: boolean) => void
  open?: undefined
}

type TraceCollapsibleProps =
  | TraceCollapsibleControlled
  | TraceCollapsibleUncontrolled

interface TraceCollapsibleTriggerProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface TraceCollapsibleContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

function showTraceLineChild(children: ReactNode, ink: TraceInk) {
  const isStringChild = typeof children == 'string'

  if (isStringChild) {
    return <Text style={[looks.title, ink]}>{children}</Text>
  }

  return children
}

export function Trace({ children, style, entrance = 'rise' }: TraceProps) {
  return (
    <Entrance preset={entrance} style={[looks.trace, style]}>
      <View style={[looks.trace, style]}>{children}</View>
    </Entrance>
  )
}

export function TraceLine({ children, status, style }: TraceLineProps) {
  const lineLook = pickTraceLineLook(status)
  const shownChild = showTraceLineChild(children, lineLook.ink)
  const lineStyle = pickLineStyle(lineLook.isFaded, style)

  return (
    <sharedTraceInk.Provider value={lineLook.ink}>
      <View style={lineStyle}>{shownChild}</View>
    </sharedTraceInk.Provider>
  )
}

function showTraceIconChild(children: ReactNode, ink: TraceInk) {
  const isStringChild = typeof children == 'string'

  if (isStringChild) {
    return <Text style={[looks.mark, ink]}>{children}</Text>
  }

  return children
}

export function TraceIcon({ children, style }: TraceIconProps) {
  const ink = useContext(sharedTraceInk)
  const shownChild = showTraceIconChild(children, ink)

  return (
    <View
      accessibilityElementsHidden={true}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[looks.icon, style]}
    >
      {shownChild}
    </View>
  )
}

export function TraceTitle({ children, style }: TraceTitleProps) {
  const ink = useContext(sharedTraceInk)
  const titleLineCount = 1

  return (
    <Text numberOfLines={titleLineCount} style={[looks.title, ink, style]}>
      {children}
    </Text>
  )
}

export function TraceDescription({ children, style }: TraceDescriptionProps) {
  return <Text style={[looks.description, style]}>{children}</Text>
}

export function TraceCollapsible({
  children,
  defaultOpen = false,
  disabled = false,
  onOpenChange,
  open,
  style,
}: TraceCollapsibleProps) {
  const [storedOpen, setStoredOpen] = useState(defaultOpen)
  const isOpen = readShownOpen(open, storedOpen)
  const openFlags: TraceOpenFlags = { isOpen }

  function publishOpen(nextOpen: boolean) {
    const isUncontrolled = open == null

    if (isUncontrolled) {
      setStoredOpen(nextOpen)
    }

    const isMissingChange = onOpenChange == null

    if (isMissingChange) {
      return
    }

    onOpenChange(nextOpen)
  }

  return (
    <sharedTraceOpen.Provider value={openFlags}>
      <Collapsible
        defaultOpen={defaultOpen}
        disabled={disabled}
        onOpenChange={publishOpen}
        open={isOpen}
        style={[looks.traceCollapsible, style]}
      >
        {children}
      </Collapsible>
    </sharedTraceOpen.Provider>
  )
}

function TraceMark() {
  const openFlags = useTraceOpen()

  function createTurn() {
    const isRowOpen = openFlags.isOpen

    if (isRowOpen) {
      return new Animated.Value(MARK_TURNED)
    }

    return new Animated.Value(MARK_FLAT)
  }

  const [turn] = useState(createTurn)

  useEffect(
    function turnMark() {
      const markTurnMilliseconds = 150
      const isRowOpen = openFlags.isOpen
      const nextTurn = isRowOpen ? MARK_TURNED : MARK_FLAT

      Animated.timing(turn, {
        toValue: nextTurn,
        duration: markTurnMilliseconds,
        useNativeDriver: true,
      }).start()
    },
    [openFlags.isOpen, turn],
  )

  const rotation = turn.interpolate({
    inputRange: [MARK_FLAT, MARK_TURNED],
    outputRange: ['0deg', '90deg'],
  })

  const turnLook = { transform: [{ rotate: rotation }] }

  return (
    <Animated.Text
      accessibilityElementsHidden={true}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[looks.chevron, turnLook]}
    >
      ›
    </Animated.Text>
  )
}

export function TraceCollapsibleTrigger({
  children,
  style,
}: TraceCollapsibleTriggerProps) {
  return (
    <CollapsibleTrigger style={[looks.triggerRow, style]}>
      {children}
      <TraceMark />
    </CollapsibleTrigger>
  )
}

function showTraceCollapsibleChild(children: ReactNode) {
  const isStringChild = typeof children == 'string'

  if (isStringChild) {
    return <Text style={looks.description}>{children}</Text>
  }

  return children
}

export function TraceCollapsibleContent({
  children,
  style,
}: TraceCollapsibleContentProps) {
  const shownChild = showTraceCollapsibleChild(children)

  const isStyleMissing = style == null

  if (isStyleMissing) {
    return <CollapsibleContent>{shownChild}</CollapsibleContent>
  }

  return <CollapsibleContent style={style}>{shownChild}</CollapsibleContent>
}

const looks = StyleSheet.create({
  trace: {
    alignItems: 'stretch',
    flexDirection: 'column',
    gap: theme.captionGap,
    width: '100%',
  },
  traceCollapsible: {
    width: '100%',
  },
  line: {
    alignItems: 'center',
    flexDirection: 'row',
    flexShrink: 1,
    gap: theme.captionGap,
    maxWidth: '100%',
  },
  quietInk: {
    color: theme.mutedForeground,
  },
  errorInk: {
    color: theme.destructive,
  },
  pending: {
    opacity: theme.disabledOpacity,
  },
  icon: {
    alignItems: 'center',
    flexShrink: 0,
    justifyContent: 'center',
  },
  title: {
    flexShrink: 1,
    fontSize: theme.labelSize,
  },
  description: {
    color: theme.mutedForeground,
    flexShrink: 0,
    fontSize: theme.labelSize,
  },
  mark: {
    fontSize: theme.labelSize,
  },
  triggerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: theme.captionGap,
    maxWidth: '100%',
  },
  chevron: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})

function pickTraceLineLook(status: TraceLineStatus | undefined): TraceLineLook {
  switch (status) {
    case 'running':
      return { ink: looks.quietInk, isFaded: false }

    case 'error':
      return { ink: looks.errorInk, isFaded: false }

    case 'pending':
      return { ink: looks.quietInk, isFaded: true }

    case undefined:
      return { ink: looks.quietInk, isFaded: false }
  }
}

function pickLineStyle(
  isFaded: boolean,
  style: StyleProp<ViewStyle> | undefined,
) {
  const isPending = isFaded

  if (isPending) {
    return [looks.line, looks.pending, style]
  }

  return [looks.line, style]
}

function readShownOpen(passedOpen: boolean | undefined, storedOpen: boolean) {
  const isControlled = passedOpen != null

  if (isControlled) {
    return passedOpen
  }

  return storedOpen
}

function useTraceOpen(): TraceOpenFlags {
  const openFlags = useContext(sharedTraceOpen)

  const isMissingOpen = openFlags == null

  if (isMissingOpen) {
    throw new Error('Trace collapsible parts must sit inside TraceCollapsible')
  }

  return openFlags
}

const MARK_FLAT = 0
const MARK_TURNED = 1

// A View does not pass color down to its text, so the line shares its ink.
const sharedTraceInk = createContext<TraceInk>(looks.quietInk)

const sharedTraceOpen = createContext<TraceOpenFlags | null>(null)
