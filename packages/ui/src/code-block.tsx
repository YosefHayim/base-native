import {
  Children,
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react'
import {
  Pressable,
  ScrollView,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { CheckMark } from './check-mark'
import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

// A View does not pass the code size down to its text.
const CODE_DIRECTION = 'ltr'
const CODE_FONT_FAMILY = 'monospace'

// Lets a wrapped line shrink to the pane instead of forcing the row wider.
const codeSlotMinWidth = 0

// numberOfLines caps the line at the pane on web. A wide cap lets it scroll.
const nowrapWidthCap = 100000

const codeBorderWidth = 1

type CodeBlockVariant = 'default' | 'destructive'
type CodeBlockSize = 'default' | 'sm'
type CodeBlockLineVariant = 'default' | 'added' | 'removed' | 'highlighted'

interface CodeBlockReading {
  size: CodeBlockSize
  wrap: boolean
}

const sharedCodeBlockReading = createContext<CodeBlockReading>({
  size: 'default',
  wrap: false,
})

const looks = StyleSheet.create({
  block: {
    flexDirection: 'column',
    width: '100%',
    overflow: 'hidden',
    borderWidth: codeBorderWidth,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.background,
  },
  borderDefault: {
    borderColor: theme.border,
  },
  borderDestructive: {
    borderColor: theme.destructive,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.actionGap,
    paddingHorizontal: theme.fieldPaddingHorizontal,
    paddingVertical: theme.captionGap,
    borderBottomWidth: codeBorderWidth,
    borderBottomColor: theme.border,
  },
  title: {
    flexGrow: 1,
    flexShrink: 1,
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginStart: 'auto',
    gap: theme.actionGap,
  },
  copyButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.buttonPaddingExtraSmall,
    paddingVertical: theme.captionGap,
    borderRadius: theme.radiusMedium,
  },
  copyLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  copiedFace: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.actionGap,
  },
  column: {
    flexDirection: 'column',
    paddingHorizontal: theme.fieldPaddingHorizontal,
    paddingVertical: theme.captionGap,
  },
  columnStart: {
    alignItems: 'flex-start',
  },
  columnStretch: {
    alignItems: 'stretch',
    alignSelf: 'stretch',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.actionGap,
    paddingHorizontal: theme.fieldPaddingHorizontal,
    paddingVertical: theme.captionGap,
    borderTopWidth: codeBorderWidth,
    borderTopColor: theme.border,
  },
  numberedLine: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.actionGap,
  },
  numberedLineWrap: {
    alignSelf: 'stretch',
  },
  lineNumber: {
    flexShrink: 0,
    minWidth: theme.controlHeightSmall,
    color: theme.mutedForeground,
    fontFamily: CODE_FONT_FAMILY,
    textAlign: 'right',
    writingDirection: CODE_DIRECTION,
  },
  codeSlot: {
    flexDirection: 'column',
  },
  codeSlotWrap: {
    flexGrow: 1,
    flexShrink: 1,
    minWidth: codeSlotMinWidth,
  },
  line: {
    alignItems: 'flex-start',
    paddingHorizontal: theme.actionGap,
    paddingVertical: theme.switchInset,
  },
  lineWrap: {
    alignSelf: 'stretch',
    alignItems: 'stretch',
  },
  linePlain: {
    backgroundColor: theme.transparent,
  },
  lineAdded: {
    backgroundColor: theme.secondary,
  },
  lineRemoved: {
    backgroundColor: theme.destructive,
  },
  lineHighlighted: {
    backgroundColor: theme.accent,
  },
  codeFace: {
    color: theme.foreground,
    fontFamily: CODE_FONT_FAMILY,
    textAlign: 'left',
    writingDirection: CODE_DIRECTION,
  },
  codeSize: {
    fontSize: theme.bodySize,
  },
  codeSizeSmall: {
    fontSize: theme.labelSize,
  },
  lineFrame: {
    minHeight: theme.bodySize,
  },
  lineFrameSmall: {
    minHeight: theme.labelSize,
  },
  removedFace: {
    color: theme.destructiveForeground,
  },
  nowrapFace: {
    maxWidth: nowrapWidthCap,
  },
})

interface CodeMetrics {
  sizeLook: TextStyle
  frame: ViewStyle
}

function pickCodeMetrics(size: CodeBlockSize): CodeMetrics {
  switch (size) {
    case 'sm':
      return { sizeLook: looks.codeSizeSmall, frame: looks.lineFrameSmall }

    case 'default':
      return { sizeLook: looks.codeSize, frame: looks.lineFrame }
  }
}

interface LineLook {
  fill: ViewStyle
  face: TextStyle
}

function pickLineLook(variant: CodeBlockLineVariant): LineLook {
  switch (variant) {
    case 'added':
      return { fill: looks.lineAdded, face: looks.codeFace }

    case 'removed':
      return { fill: looks.lineRemoved, face: looks.removedFace }

    case 'highlighted':
      return { fill: looks.lineHighlighted, face: looks.codeFace }

    case 'default':
      return { fill: looks.linePlain, face: looks.codeFace }
  }
}

function pickCodeBlockBorder(variant: CodeBlockVariant): ViewStyle {
  switch (variant) {
    case 'destructive':
      return looks.borderDestructive

    case 'default':
      return looks.borderDefault
  }
}

function pickColumnLook(isWrapped: boolean): StyleProp<ViewStyle> {
  const staysOnOneLine = isWrapped == false

  if (staysOnOneLine) {
    return [looks.column, looks.columnStart]
  }

  return [looks.column, looks.columnStretch]
}

function pickNumberedLineLook(isWrapped: boolean): StyleProp<ViewStyle> {
  const staysOnOneLine = isWrapped == false

  if (staysOnOneLine) {
    return looks.numberedLine
  }

  return [looks.numberedLine, looks.numberedLineWrap]
}

function pickCodeSlotLook(isWrapped: boolean): StyleProp<ViewStyle> {
  const staysOnOneLine = isWrapped == false

  if (staysOnOneLine) {
    return looks.codeSlot
  }

  return [looks.codeSlot, looks.codeSlotWrap]
}

function pickLineFrame(
  isWrapped: boolean,
  metrics: CodeMetrics,
  lineLook: LineLook,
): StyleProp<ViewStyle> {
  const staysOnOneLine = isWrapped == false

  if (staysOnOneLine) {
    return [looks.line, metrics.frame, lineLook.fill]
  }

  return [looks.line, looks.lineWrap, metrics.frame, lineLook.fill]
}

function pickCodeFace(
  isWrapped: boolean,
  metrics: CodeMetrics,
  lineLook: LineLook,
): StyleProp<TextStyle> {
  const staysOnOneLine = isWrapped == false

  if (staysOnOneLine) {
    return [looks.codeFace, looks.nowrapFace, metrics.sizeLook, lineLook.face]
  }

  return [looks.codeFace, metrics.sizeLook, lineLook.face]
}

function listCodeLines(code: string): string[] {
  const hasTrailingBreak = code.endsWith('\n')

  if (hasTrailingBreak) {
    const trailingBreakLength = 1
    const endIndex = code.length - trailingBreakLength
    const withoutTrailingBreak = code.slice(0, endIndex)

    return withoutTrailingBreak.split('\n')
  }

  return code.split('\n')
}

function readCodeLines(children: ReactNode): string[] | null {
  const isStringCode = typeof children == 'string'

  if (isStringCode) {
    return listCodeLines(children)
  }

  return null
}

function isLineEmpty(children: ReactNode): boolean {
  const isMissing = children == null

  if (isMissing) {
    return true
  }

  const isBlank = children == ''

  if (isBlank) {
    return true
  }

  const isList = Array.isArray(children)

  if (isList == false) {
    return false
  }

  const listedChildren = Children.toArray(children)
  const isListEmpty = listedChildren.length == 0

  return isListEmpty
}

function pickShownLine(children: ReactNode, isEmpty: boolean): ReactNode {
  const isLineBlank = isEmpty

  if (isLineBlank) {
    // A blank line keeps a glyph so the row does not collapse.
    return ' '
  }

  return children
}

function createLineKey(lineNumber: number, line: string) {
  return `${String(lineNumber)}:${line}`
}

interface CodeLineTextProps {
  children: ReactNode
  isWrapped: boolean
  style: StyleProp<TextStyle>
}

function CodeLineText({ children, isWrapped, style }: CodeLineTextProps) {
  const staysOnOneLine = isWrapped == false

  if (staysOnOneLine) {
    const singleLineCount = 1

    return (
      <Text numberOfLines={singleLineCount} style={style}>
        {children}
      </Text>
    )
  }

  return <Text style={style}>{children}</Text>
}

interface NumberedLineProps {
  children: ReactNode
  lineNumber: number
}

function NumberedLine({ children, lineNumber }: NumberedLineProps) {
  const reading = useContext(sharedCodeBlockReading)
  const metrics = pickCodeMetrics(reading.size)
  const isWrapped = reading.wrap

  const numberedLook = pickNumberedLineLook(isWrapped)
  const slotLook = pickCodeSlotLook(isWrapped)
  const numberLook = [looks.lineNumber, metrics.sizeLook]

  return (
    <View dir="ltr" style={numberedLook}>
      <Text style={numberLook}>{lineNumber}</Text>
      <View style={slotLook}>{children}</View>
    </View>
  )
}

interface CodeTextLinesProps {
  lineNumbers: boolean
  lines: readonly string[]
  startLine: number
}

function CodeTextLines({ lineNumbers, lines, startLine }: CodeTextLinesProps) {
  function showCodeLine(line: string, offset: number) {
    const lineNumber = startLine + offset
    const lineKey = createLineKey(lineNumber, line)
    const isNumbered = lineNumbers

    if (isNumbered) {
      return (
        <NumberedLine key={lineKey} lineNumber={lineNumber}>
          <CodeBlockLine>{line}</CodeBlockLine>
        </NumberedLine>
      )
    }

    return <CodeBlockLine key={lineKey}>{line}</CodeBlockLine>
  }

  return lines.map(showCodeLine)
}

interface NodeLinesProps {
  children: ReactNode
  startLine: number
}

function NodeLines({ children, startLine }: NodeLinesProps) {
  const childNodes = Children.toArray(children)

  function showNodeLine(child: ReactNode, offset: number) {
    const lineNumber = startLine + offset
    const lineKey = String(lineNumber)
    const isStringLine = typeof child == 'string'

    if (isStringLine) {
      return (
        <NumberedLine key={lineKey} lineNumber={lineNumber}>
          <CodeBlockLine>{child}</CodeBlockLine>
        </NumberedLine>
      )
    }

    return (
      <NumberedLine key={lineKey} lineNumber={lineNumber}>
        {child}
      </NumberedLine>
    )
  }

  return childNodes.map(showNodeLine)
}

interface CodeBlockLinesProps {
  children: ReactNode
  lineNumbers: boolean
  startLine: number
}

function CodeBlockLines({
  children,
  lineNumbers,
  startLine,
}: CodeBlockLinesProps) {
  const codeLines = readCodeLines(children)
  const hasCodeLines = codeLines != null

  if (hasCodeLines) {
    return (
      <CodeTextLines
        lineNumbers={lineNumbers}
        lines={codeLines}
        startLine={startLine}
      />
    )
  }

  const isNumbered = lineNumbers

  if (isNumbered) {
    return <NodeLines startLine={startLine}>{children}</NodeLines>
  }

  return children
}

interface CodeBlockScrollerProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  wrap: boolean
}

function CodeBlockScroller({ children, style, wrap }: CodeBlockScrollerProps) {
  const isWrapped = wrap
  const scrollsSideways = isWrapped == false
  const columnLook = pickColumnLook(isWrapped)

  return (
    <ScrollView
      contentContainerStyle={columnLook}
      dir="ltr"
      horizontal={scrollsSideways}
      style={style}
    >
      {children}
    </ScrollView>
  )
}

interface CopyFaceProps {
  label: string
  isCopied: boolean
}

function pickShownCopyLabel(
  isCopied: boolean,
  idleLabel: string,
  copiedLabel: string,
): string {
  const isMarkCopied = isCopied

  if (isMarkCopied) {
    return copiedLabel
  }

  return idleLabel
}

function CopyFace({ label, isCopied }: CopyFaceProps) {
  const isMarkCopied = isCopied

  if (isMarkCopied) {
    return (
      <View style={looks.copiedFace}>
        <CheckMark />
        <Text style={looks.copyLabel}>{label}</Text>
      </View>
    )
  }

  return <Text style={looks.copyLabel}>{label}</Text>
}

interface CodeBlockProps {
  children: ReactNode
  variant?: CodeBlockVariant
  size?: CodeBlockSize
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function CodeBlock({
  children,
  variant = 'default',
  size = 'default',
  style,
  entrance = 'rise',
}: CodeBlockProps) {
  const reading = useContext(sharedCodeBlockReading)
  const borderLook = pickCodeBlockBorder(variant)
  const blockLook = [looks.block, borderLook, style]
  const nextReading = { size, wrap: reading.wrap }

  return (
    <Entrance preset={entrance} style={blockLook}>
      <sharedCodeBlockReading.Provider value={nextReading}>
        <View style={blockLook}>{children}</View>
      </sharedCodeBlockReading.Provider>
    </Entrance>
  )
}

interface CodeBlockHeaderProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function CodeBlockHeader({ children, style }: CodeBlockHeaderProps) {
  const headerLook = [looks.header, style]

  return <View style={headerLook}>{children}</View>
}

interface CodeBlockTitleProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

export function CodeBlockTitle({ children, style }: CodeBlockTitleProps) {
  const titleLineCount = 1
  const titleLook = [looks.title, style]

  return (
    <Text numberOfLines={titleLineCount} style={titleLook}>
      {children}
    </Text>
  )
}

interface CodeBlockActionsProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function CodeBlockActions({ children, style }: CodeBlockActionsProps) {
  const actionsLook = [looks.actions, style]

  return <View style={actionsLook}>{children}</View>
}

interface CodeBlockCopyButtonProps {
  value: string
  label: string
  copiedLabel: string
  style?: StyleProp<ViewStyle>
}

export function CodeBlockCopyButton({
  value: heldCode,
  label,
  copiedLabel,
  style,
}: CodeBlockCopyButtonProps) {
  const [isCopied, setIsCopied] = useState(false)

  useEffect(
    function holdCopiedMark() {
      const isStillIdle = isCopied == false

      if (isStillIdle) {
        return
      }

      const copiedHoldMilliseconds = 2000

      function showIdleMark() {
        setIsCopied(false)
      }

      const copiedTimer = setTimeout(showIdleMark, copiedHoldMilliseconds)

      function stopCopiedHold() {
        clearTimeout(copiedTimer)
      }

      return stopCopiedHold
    },
    [isCopied],
  )

  function handleCopyPress() {
    setIsCopied(true)
  }

  const copyLook = [looks.copyButton, style]
  const shownLabel = pickShownCopyLabel(isCopied, label, copiedLabel)

  return (
    <Pressable
      accessibilityLabel={shownLabel}
      accessibilityRole="button"
      accessibilityValue={{ text: heldCode }}
      onPress={handleCopyPress}
      style={copyLook}
    >
      <CopyFace isCopied={isCopied} label={shownLabel} />
    </Pressable>
  )
}

interface CodeBlockContentProps {
  children: ReactNode
  wrap?: boolean
  lineNumbers?: boolean
  startLine?: number
  style?: StyleProp<ViewStyle>
}

export function CodeBlockContent({
  children,
  wrap = false,
  lineNumbers = false,
  startLine = 1,
  style,
}: CodeBlockContentProps) {
  const reading = useContext(sharedCodeBlockReading)
  const nextReading = { size: reading.size, wrap }

  return (
    <sharedCodeBlockReading.Provider value={nextReading}>
      <CodeBlockScroller style={style} wrap={wrap}>
        <CodeBlockLines lineNumbers={lineNumbers} startLine={startLine}>
          {children}
        </CodeBlockLines>
      </CodeBlockScroller>
    </sharedCodeBlockReading.Provider>
  )
}

interface CodeBlockLineProps {
  children: ReactNode
  variant?: CodeBlockLineVariant
  style?: StyleProp<ViewStyle>
}

export function CodeBlockLine({
  children,
  variant = 'default',
  style,
}: CodeBlockLineProps) {
  const reading = useContext(sharedCodeBlockReading)
  const metrics = pickCodeMetrics(reading.size)
  const lineLook = pickLineLook(variant)
  const isEmpty = isLineEmpty(children)

  const shownLine = pickShownLine(children, isEmpty)
  const isWrapped = reading.wrap
  const chosenLineFrame = pickLineFrame(isWrapped, metrics, lineLook)
  const chosenFace = pickCodeFace(isWrapped, metrics, lineLook)

  return (
    <View dir="ltr" style={[chosenLineFrame, style]}>
      <CodeLineText isWrapped={isWrapped} style={chosenFace}>
        {shownLine}
      </CodeLineText>
    </View>
  )
}

interface CodeBlockFooterProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function CodeBlockFooter({ children, style }: CodeBlockFooterProps) {
  const footerLook = [looks.footer, style]

  return <View style={footerLook}>{children}</View>
}
