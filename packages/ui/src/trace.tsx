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
import { ChevronRightMark } from './marks'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

type TraceLineStatus = 'running' | 'error' | 'pending'

type TraceInk = Looks['quietInk'] | Looks['errorInk']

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
  TraceCollapsibleControlled | TraceCollapsibleUncontrolled

interface TraceCollapsibleTriggerProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface TraceCollapsibleContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

function showTraceLineChild(children: ReactNode, ink: TraceInk, looks: Looks) {
  const isStringChild = typeof children == 'string'

  if (isStringChild) {
    return <Text style={[looks.title, ink]}>{children}</Text>
  }

  return children
}

export function Trace({ children, style, entrance }: TraceProps) {
  const looks = useLooks(describeLooks)

  return (
    <Entrance preset={entrance} style={[looks.trace, style]}>
      {children}
    </Entrance>
  )
}

export function TraceLine({ children, status, style }: TraceLineProps) {
  const looks = useLooks(describeLooks)
  const ink = pickTraceLineInk(status, looks)
  const shownChild = showTraceLineChild(children, ink, looks)

  return (
    <sharedTraceStatus.Provider value={status}>
      <View style={[looks.line, style]}>{shownChild}</View>
    </sharedTraceStatus.Provider>
  )
}

function showTraceIconChild(children: ReactNode, ink: TraceInk, looks: Looks) {
  const isStringChild = typeof children == 'string'

  if (isStringChild) {
    return <Text style={[looks.mark, ink]}>{children}</Text>
  }

  return children
}

export function TraceIcon({ children, style }: TraceIconProps) {
  const looks = useLooks(describeLooks)
  const status = useContext(sharedTraceStatus)
  const ink = pickTraceLineInk(status, looks)
  const shownChild = showTraceIconChild(children, ink, looks)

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
  const looks = useLooks(describeLooks)
  const status = useContext(sharedTraceStatus)
  const ink = pickTraceLineInk(status, looks)
  const titleLineCount = 1

  return (
    <Text numberOfLines={titleLineCount} style={[looks.title, ink, style]}>
      {children}
    </Text>
  )
}

export function TraceDescription({ children, style }: TraceDescriptionProps) {
  const looks = useLooks(describeLooks)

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
  const looks = useLooks(describeLooks)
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
  const theme = useTheme()
  const openFlags = useTraceOpen()
  const isMotionReduced = useReducedMotion()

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
        duration: pickMotionMilliseconds(isMotionReduced, markTurnMilliseconds),
        useNativeDriver: true,
      }).start()
    },
    [isMotionReduced, openFlags.isOpen, turn],
  )

  const rotation = turn.interpolate({
    inputRange: [MARK_FLAT, MARK_TURNED],
    outputRange: ['0deg', '90deg'],
  })

  const turnLook = { transform: [{ rotate: rotation }] }

  return (
    <Animated.View
      accessibilityElementsHidden={true}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={turnLook}
    >
      <ChevronRightMark color={theme.mutedForeground} />
    </Animated.View>
  )
}

export function TraceCollapsibleTrigger({
  children,
  style,
}: TraceCollapsibleTriggerProps) {
  const looks = useLooks(describeLooks)

  return (
    <CollapsibleTrigger style={[looks.triggerRow, style]}>
      {children}
      <TraceMark />
    </CollapsibleTrigger>
  )
}

function showTraceCollapsibleChild(children: ReactNode, looks: Looks) {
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
  const looks = useLooks(describeLooks)
  const shownChild = showTraceCollapsibleChild(children, looks)

  return (
    <CollapsibleContent style={[looks.content, style]}>
      {shownChild}
    </CollapsibleContent>
  )
}

function describeLooks(theme: Theme) {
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
    // The note starts under the step title, past the mark and its gap.
    content: {
      paddingStart: theme.dialogGap + theme.captionGap,
    },
    line: {
      alignItems: 'center',
      flexDirection: 'row',
      flexShrink: 1,
      gap: theme.captionGap,
      maxWidth: '100%',
      // A still line is as tall as a folding one, so the steps keep one rhythm.
      minHeight: theme.controlHeight,
    },
    quietInk: {
      color: theme.mutedForeground,
    },
    errorInk: {
      color: theme.destructive,
    },
    icon: {
      alignItems: 'center',
      flexShrink: 0,
      justifyContent: 'center',
      // Every step title starts at the same edge, whatever its mark is.
      width: theme.dialogGap,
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
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickTraceLineInk(
  status: TraceLineStatus | undefined,
  looks: Looks,
): TraceInk {
  switch (status) {
    case 'running':
      return looks.quietInk

    case 'error':
      return looks.errorInk

    case 'pending':
      return looks.quietInk

    case undefined:
      return looks.quietInk
  }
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

// A View does not pass color down to its text, so the line shares its status
// and each part picks the ink of the theme that is shown now.
const sharedTraceStatus = createContext<TraceLineStatus | undefined>(undefined)

const sharedTraceOpen = createContext<TraceOpenFlags | null>(null)

prepareLooks(describeLooks)
