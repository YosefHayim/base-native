import { createContext, type ReactNode, useContext, useEffect } from 'react'
import {
  Animated,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useOwnValue } from '../hooks/use-own-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { ChevronRightIcon } from '../icons/single/chevron-right-glyph'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '../layout/collapsible'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'

type TraceLineStatus = 'running' | 'error' | 'pending'

type TraceInk = Styles['quietInk'] | Styles['errorInk']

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

function showTraceLineChild(
  children: ReactNode,
  ink: TraceInk,
  styles: Styles,
) {
  if (typeof children == 'string') {
    return <Text style={[styles.title, ink]}>{children}</Text>
  }

  return children
}

export function Trace({ children, style, entrance }: TraceProps) {
  const styles = useStyles(createStyles)

  return (
    <Entrance preset={entrance} style={[styles.trace, style]}>
      {children}
    </Entrance>
  )
}

export function TraceLine({ children, status, style }: TraceLineProps) {
  const styles = useStyles(createStyles)
  const ink = pickTraceLineInk(status, styles)
  const shownChild = showTraceLineChild(children, ink, styles)

  return (
    <SharedTraceStatus value={status}>
      <View style={[styles.line, style]}>{shownChild}</View>
    </SharedTraceStatus>
  )
}

function showTraceIconChild(
  children: ReactNode,
  ink: TraceInk,
  styles: Styles,
) {
  if (typeof children == 'string') {
    return <Text style={[styles.mark, ink]}>{children}</Text>
  }

  return children
}

export function TraceIcon({ children, style }: TraceIconProps) {
  const styles = useStyles(createStyles)
  const status = useContext(SharedTraceStatus)
  const ink = pickTraceLineInk(status, styles)
  const shownChild = showTraceIconChild(children, ink, styles)

  return (
    <View
      accessibilityElementsHidden={true}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[styles.icon, style]}
    >
      {shownChild}
    </View>
  )
}

export function TraceTitle({ children, style }: TraceTitleProps) {
  const styles = useStyles(createStyles)
  const status = useContext(SharedTraceStatus)
  const ink = pickTraceLineInk(status, styles)

  return (
    <Text numberOfLines={1} style={[styles.title, ink, style]}>
      {children}
    </Text>
  )
}

export function TraceDescription({ children, style }: TraceDescriptionProps) {
  const styles = useStyles(createStyles)

  return <Text style={[styles.description, style]}>{children}</Text>
}

export function TraceCollapsible({
  children,
  defaultOpen = false,
  disabled = false,
  onOpenChange,
  open,
  style,
}: TraceCollapsibleProps) {
  const styles = useStyles(createStyles)
  const [isOpen, changeOpen] = useOwnValue(open, defaultOpen, onOpenChange)
  const openFlags: TraceOpenFlags = { isOpen }

  return (
    <SharedTraceOpen value={openFlags}>
      <Collapsible
        defaultOpen={defaultOpen}
        disabled={disabled}
        onOpenChange={changeOpen}
        open={isOpen}
        style={[styles.traceCollapsible, style]}
      >
        {children}
      </Collapsible>
    </SharedTraceOpen>
  )
}

function TraceMark() {
  const design = useDesign()
  const openFlags = useTraceOpen()
  const timeScale = useTimeScale()
  let markTurn = 0

  if (openFlags.isOpen) {
    markTurn = 1
  }

  const turn = useAnimatedValue(markTurn)

  useEffect(
    function turnMark() {
      const markTurnMilliseconds = 150

      Animated.timing(turn, {
        toValue: markTurn,
        duration: markTurnMilliseconds * timeScale,
        useNativeDriver: canUseNativeDriver(),
      }).start()
    },
    [markTurn, turn, timeScale],
  )

  const rotation = turn.interpolate({
    inputRange: [0, 1],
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
      <ChevronRightIcon color={design.mutedForeground} width={16} />
    </Animated.View>
  )
}

export function TraceCollapsibleTrigger({
  children,
  style,
}: TraceCollapsibleTriggerProps) {
  const styles = useStyles(createStyles)

  return (
    <CollapsibleTrigger style={[styles.triggerRow, style]}>
      {children}
      <TraceMark />
    </CollapsibleTrigger>
  )
}

function showTraceCollapsibleChild(children: ReactNode, styles: Styles) {
  if (typeof children == 'string') {
    return <Text style={styles.description}>{children}</Text>
  }

  return children
}

export function TraceCollapsibleContent({
  children,
  style,
}: TraceCollapsibleContentProps) {
  const styles = useStyles(createStyles)
  const shownChild = showTraceCollapsibleChild(children, styles)

  return (
    <CollapsibleContent style={[styles.content, style]}>
      {shownChild}
    </CollapsibleContent>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    trace: {
      alignItems: 'stretch',
      flexDirection: 'column',
      gap: design.captionGap,
      width: '100%',
    },
    traceCollapsible: {
      width: '100%',
    },
    // The note starts under the step title, past the mark and its gap.
    content: {
      paddingStart: design.dialogGap + design.captionGap,
    },
    line: {
      alignItems: 'center',
      flexDirection: 'row',
      flexShrink: 1,
      gap: design.captionGap,
      maxWidth: '100%',
      // A still line is as tall as a folding one, so the steps keep one rhythm.
      minHeight: design.controlHeight,
    },
    quietInk: {
      color: design.mutedForeground,
    },
    errorInk: {
      color: design.destructiveInk,
    },
    icon: {
      alignItems: 'center',
      flexShrink: 0,
      justifyContent: 'center',
      // Every step title starts at the same edge, whatever its mark is.
      width: design.dialogGap,
    },
    title: {
      flexShrink: 1,
      fontSize: design.labelSize,
    },
    description: {
      color: design.mutedForeground,
      flexShrink: 0,
      fontSize: design.labelSize,
    },
    mark: {
      fontSize: design.labelSize,
    },
    triggerRow: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: design.captionGap,
      maxWidth: '100%',
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickTraceLineInk(
  status: TraceLineStatus | undefined,
  styles: Styles,
): TraceInk {
  switch (status) {
    case 'running':
      return styles.quietInk

    case 'error':
      return styles.errorInk

    case 'pending':
      return styles.quietInk

    case undefined:
      return styles.quietInk
  }
}

function useTraceOpen(): TraceOpenFlags {
  const openFlags = useContext(SharedTraceOpen)

  if (openFlags == null) {
    throw new Error('Trace collapsible parts must sit inside TraceCollapsible')
  }

  return openFlags
}

// A View does not pass color down to its text, so the line shares its status
// and each part picks the ink of the design that is shown now.
const SharedTraceStatus = createContext<TraceLineStatus | undefined>(undefined)

const SharedTraceOpen = createContext<TraceOpenFlags | null>(null)

prepareStyles(createStyles)
