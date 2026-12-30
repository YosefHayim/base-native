import {
  Children,
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react'
import {
  Platform,
  Pressable,
  ScrollView,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { copyText } from '../device/copy-text'
import { CheckMark } from '../icons/check-mark'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from './text'

type CodeBlockVariant = 'default' | 'destructive'
type CodeBlockSize = 'md' | 'sm'
type CodeBlockLineVariant = 'default' | 'added' | 'removed' | 'highlighted'

interface CodeBlockReading {
  size: CodeBlockSize
  wrap: boolean
}

interface CodeMetrics {
  sizeLook: TextStyle
  frame: ViewStyle
}

interface LineLook {
  fill: ViewStyle
  face: TextStyle
}

interface LineShape {
  isWrapped: boolean
  metrics: CodeMetrics
  lineLook: LineLook
}

interface CodeLineTextProps {
  children: ReactNode
  isWrapped: boolean
  style: StyleProp<TextStyle>
}

interface NumberedLineProps {
  children: ReactNode
  lineNumber: number
}

interface CodeTextLinesProps {
  lineNumbers: boolean
  lines: readonly string[]
  startLine: number
}

interface NodeLinesProps {
  children: ReactNode
  startLine: number
}

interface CodeBlockLinesProps {
  children: ReactNode
  lineNumbers: boolean
  startLine: number
}

interface CodeBlockScrollerProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  wrap: boolean
}

interface CopyFaceProps {
  label: string
  isCopied: boolean
}

interface CodeBlockProps {
  children: ReactNode
  variant?: CodeBlockVariant
  size?: CodeBlockSize
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface CodeBlockHeaderProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface CodeBlockTitleProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface CodeBlockActionsProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface CodeBlockCopyButtonProps {
  value: string
  label: string
  copiedLabel: string
  onCopy?: (code: string) => void | Promise<void>
  style?: StyleProp<ViewStyle>
}

interface CodeBlockContentProps {
  children: ReactNode
  wrap?: boolean
  lineNumbers?: boolean
  startLine?: number
  style?: StyleProp<ViewStyle>
}

interface CodeBlockLineProps {
  children: ReactNode
  variant?: CodeBlockLineVariant
  style?: StyleProp<ViewStyle>
}

interface CodeBlockFooterProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

function CodeLineText({ children, isWrapped, style }: CodeLineTextProps) {
  if (isWrapped == false) {
    return (
      <Text numberOfLines={1} style={style}>
        {children}
      </Text>
    )
  }

  return <Text style={style}>{children}</Text>
}

function NumberedLine({ children, lineNumber }: NumberedLineProps) {
  const styles = useStyles(createStyles)
  const reading = useContext(SharedCodeBlockReading)
  const metrics = pickCodeMetrics(reading.size, styles)
  const isWrapped = reading.wrap

  const numberedLook = pickNumberedLineLook(isWrapped, styles)
  const slotLook = pickCodeSlotLook(isWrapped, styles)
  const numberLook = [styles.lineNumber, metrics.sizeLook]

  return (
    <View dir="ltr" style={numberedLook}>
      <Text style={numberLook}>{lineNumber}</Text>
      <View style={slotLook}>{children}</View>
    </View>
  )
}

function CodeTextLines({ lineNumbers, lines, startLine }: CodeTextLinesProps) {
  function showCodeLine(line: string, offset: number) {
    const lineNumber = startLine + offset
    const lineKey = createLineKey(lineNumber, line)

    if (lineNumbers) {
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

function NodeLines({ children, startLine }: NodeLinesProps) {
  const childNodes = Children.toArray(children)

  function showNodeLine(child: ReactNode, offset: number) {
    const lineNumber = startLine + offset
    const lineKey = String(lineNumber)

    if (typeof child == 'string') {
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

function CodeBlockLines({
  children,
  lineNumbers,
  startLine,
}: CodeBlockLinesProps) {
  const codeLines = readCodeLines(children)

  if (codeLines != null) {
    return (
      <CodeTextLines
        lineNumbers={lineNumbers}
        lines={codeLines}
        startLine={startLine}
      />
    )
  }

  if (lineNumbers) {
    return <NodeLines startLine={startLine}>{children}</NodeLines>
  }

  return children
}

function CodeBlockScroller({ children, style, wrap }: CodeBlockScrollerProps) {
  const styles = useStyles(createStyles)
  const isWrapped = wrap
  const scrollsSideways = isWrapped == false
  const columnLook = pickColumnLook(isWrapped, styles)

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

function CopyFace({ label, isCopied }: CopyFaceProps) {
  const styles = useStyles(createStyles)

  if (isCopied) {
    return (
      <View style={styles.copiedFace}>
        <CheckMark />
        <Text style={styles.copyLabel}>{label}</Text>
      </View>
    )
  }

  return <Text style={styles.copyLabel}>{label}</Text>
}

export function CodeBlock({
  children,
  variant = 'default',
  size = 'md',
  style,
  entrance,
}: CodeBlockProps) {
  const styles = useStyles(createStyles)
  const reading = useContext(SharedCodeBlockReading)
  const borderLook = pickCodeBlockBorder(variant, styles)
  const blockLook = [styles.block, borderLook]
  const nextReading = { size, wrap: reading.wrap }

  return (
    <Entrance preset={entrance} style={[styles.frame, style]}>
      <SharedCodeBlockReading value={nextReading}>
        <View style={blockLook}>{children}</View>
      </SharedCodeBlockReading>
    </Entrance>
  )
}

export function CodeBlockHeader({ children, style }: CodeBlockHeaderProps) {
  const styles = useStyles(createStyles)
  const headerLook = [styles.header, style]

  return <View style={headerLook}>{children}</View>
}

export function CodeBlockTitle({ children, style }: CodeBlockTitleProps) {
  const styles = useStyles(createStyles)
  const titleLook = [styles.title, style]

  return (
    <Text numberOfLines={1} style={titleLook}>
      {children}
    </Text>
  )
}

export function CodeBlockActions({ children, style }: CodeBlockActionsProps) {
  const styles = useStyles(createStyles)
  const actionsLook = [styles.actions, style]

  return <View style={actionsLook}>{children}</View>
}

export function CodeBlockCopyButton({
  value: passedCode,
  label,
  copiedLabel,
  onCopy,
  style,
}: CodeBlockCopyButtonProps) {
  const styles = useStyles(createStyles)
  const [isCopied, setIsCopied] = useState(false)

  useEffect(
    function holdCopiedMark() {
      if (isCopied == false) {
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

  async function handleCopyPress() {
    const didCopy = await copyText(passedCode, onCopy)

    if (didCopy) {
      setIsCopied(true)
    }
  }

  const copyLook = [styles.copyButton, style]
  const shownLabel = pickShownCopyLabel(isCopied, label, copiedLabel)

  return (
    <Pressable
      accessibilityLabel={shownLabel}
      accessibilityRole="button"
      aria-valuetext={passedCode}
      onPress={handleCopyPress}
      style={copyLook}
    >
      <CopyFace isCopied={isCopied} label={shownLabel} />
    </Pressable>
  )
}

export function CodeBlockContent({
  children,
  wrap = false,
  lineNumbers = false,
  startLine = 1,
  style,
}: CodeBlockContentProps) {
  const reading = useContext(SharedCodeBlockReading)
  const nextReading = { size: reading.size, wrap }

  return (
    <SharedCodeBlockReading value={nextReading}>
      <CodeBlockScroller style={style} wrap={wrap}>
        <CodeBlockLines lineNumbers={lineNumbers} startLine={startLine}>
          {children}
        </CodeBlockLines>
      </CodeBlockScroller>
    </SharedCodeBlockReading>
  )
}

export function CodeBlockLine({
  children,
  variant = 'default',
  style,
}: CodeBlockLineProps) {
  const styles = useStyles(createStyles)
  const reading = useContext(SharedCodeBlockReading)
  const metrics = pickCodeMetrics(reading.size, styles)
  const lineLook = pickLineLook(variant, styles)
  const isEmpty = isLineEmpty(children)

  const shownLine = pickShownLine(children, isEmpty)
  const isWrapped = reading.wrap
  const lineShape = { isWrapped, metrics, lineLook }
  const chosenLineFrame = pickLineFrame(lineShape, styles)
  const chosenFace = pickCodeFace(lineShape, styles)

  return (
    <View dir="ltr" style={[chosenLineFrame, style]}>
      <CodeLineText isWrapped={isWrapped} style={chosenFace}>
        {shownLine}
      </CodeLineText>
    </View>
  )
}

export function CodeBlockFooter({ children, style }: CodeBlockFooterProps) {
  const styles = useStyles(createStyles)
  const footerLook = [styles.footer, style]

  return <View style={footerLook}>{children}</View>
}

// A View does not pass the code size down to its text.
const CODE_DIRECTION = 'ltr'
const CODE_FONT_FAMILY = 'monospace'

// Lets a wrapped line shrink to the pane instead of forcing the row wider.
const codeSlotMinWidth = 0

// numberOfLines caps the line at the pane on web. A wide cap lets it scroll.
const nowrapWidthCap = 100000

// On web a one-line text drops the spaces that indent the code.
const webIndentLook = { fontFamily: CODE_FONT_FAMILY, whiteSpace: 'pre' }

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      width: '100%',
    },
    block: {
      flexDirection: 'column',
      width: '100%',
      overflow: 'hidden',
      borderWidth: 1,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
    },
    borderDefault: {
      borderColor: design.border,
    },
    borderDestructive: {
      borderColor: design.destructive,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
      paddingHorizontal: design.fieldPaddingHorizontal,
      paddingVertical: design.captionGap,
      borderBottomWidth: 1,
      borderBottomColor: design.border,
    },
    title: {
      flexGrow: 1,
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    actions: {
      flexDirection: 'row',
      alignItems: 'center',
      marginStart: 'auto',
      gap: design.actionGap,
    },
    copyButton: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: design.buttonPaddingExtraSmall,
      paddingVertical: design.captionGap,
      borderRadius: design.radiusMedium,
    },
    copyLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    copiedFace: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    column: {
      flexDirection: 'column',
      paddingHorizontal: design.fieldPaddingHorizontal,
      paddingVertical: design.captionGap,
    },
    columnStart: {
      alignItems: 'stretch',
      minWidth: '100%',
    },
    columnStretch: {
      alignItems: 'stretch',
      alignSelf: 'stretch',
    },
    footer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
      paddingHorizontal: design.fieldPaddingHorizontal,
      paddingVertical: design.captionGap,
      borderTopWidth: 1,
      borderTopColor: design.border,
    },
    numberedLine: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: design.actionGap,
    },
    numberedLineWrap: {
      alignSelf: 'stretch',
    },
    lineNumber: {
      flexShrink: 0,
      minWidth: design.controlHeightSmall,
      color: design.mutedForeground,
      fontFamily: CODE_FONT_FAMILY,
      textAlign: 'right',
      writingDirection: CODE_DIRECTION,
    },
    codeSlot: {
      flexDirection: 'column',
      flexGrow: 1,
    },
    codeSlotWrap: {
      flexGrow: 1,
      flexShrink: 1,
      minWidth: codeSlotMinWidth,
    },
    line: {
      alignItems: 'flex-start',
      paddingHorizontal: design.actionGap,
      paddingVertical: design.switchInset,
    },
    lineWrap: {
      alignSelf: 'stretch',
      alignItems: 'stretch',
    },
    linePlain: {
      backgroundColor: design.transparent,
    },
    lineAdded: {
      backgroundColor: design.secondary,
    },
    lineRemoved: {
      backgroundColor: design.destructive,
    },
    lineHighlighted: {
      backgroundColor: design.accent,
    },
    codeFace: {
      color: design.foreground,
      fontFamily: CODE_FONT_FAMILY,
      textAlign: 'left',
      writingDirection: CODE_DIRECTION,
    },
    codeSize: {
      fontSize: design.bodySize,
    },
    codeSizeSmall: {
      fontSize: design.labelSize,
    },
    lineFrame: {
      minHeight: design.bodySize,
    },
    lineFrameSmall: {
      minHeight: design.labelSize,
    },
    removedFace: {
      color: design.destructiveForeground,
    },
    nowrapFace: {
      maxWidth: nowrapWidthCap,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickCodeMetrics(size: CodeBlockSize, styles: Styles): CodeMetrics {
  switch (size) {
    case 'sm':
      return { sizeLook: styles.codeSizeSmall, frame: styles.lineFrameSmall }

    case 'md':
      return { sizeLook: styles.codeSize, frame: styles.lineFrame }
  }
}

function pickLineLook(variant: CodeBlockLineVariant, styles: Styles): LineLook {
  switch (variant) {
    case 'added':
      return { fill: styles.lineAdded, face: styles.codeFace }

    case 'removed':
      return { fill: styles.lineRemoved, face: styles.removedFace }

    case 'highlighted':
      return { fill: styles.lineHighlighted, face: styles.codeFace }

    case 'default':
      return { fill: styles.linePlain, face: styles.codeFace }
  }
}

function pickCodeBlockBorder(
  variant: CodeBlockVariant,
  styles: Styles,
): ViewStyle {
  switch (variant) {
    case 'destructive':
      return styles.borderDestructive

    case 'default':
      return styles.borderDefault
  }
}

function pickColumnLook(
  isWrapped: boolean,
  styles: Styles,
): StyleProp<ViewStyle> {
  if (isWrapped == false) {
    return [styles.column, styles.columnStart]
  }

  return [styles.column, styles.columnStretch]
}

function pickNumberedLineLook(
  isWrapped: boolean,
  styles: Styles,
): StyleProp<ViewStyle> {
  if (isWrapped == false) {
    return styles.numberedLine
  }

  return [styles.numberedLine, styles.numberedLineWrap]
}

function pickCodeSlotLook(
  isWrapped: boolean,
  styles: Styles,
): StyleProp<ViewStyle> {
  if (isWrapped == false) {
    return styles.codeSlot
  }

  return [styles.codeSlot, styles.codeSlotWrap]
}

function pickLineFrame(
  { isWrapped, metrics, lineLook }: LineShape,
  styles: Styles,
): StyleProp<ViewStyle> {
  if (isWrapped == false) {
    return [styles.line, metrics.frame, lineLook.fill]
  }

  return [styles.line, styles.lineWrap, metrics.frame, lineLook.fill]
}

function pickCodeFace(
  { isWrapped, metrics, lineLook }: LineShape,
  styles: Styles,
): StyleProp<TextStyle> {
  if (isWrapped == false) {
    return [
      styles.codeFace,
      styles.nowrapFace,
      Platform.OS == 'web' && webIndentLook,
      metrics.sizeLook,
      lineLook.face,
    ]
  }

  return [styles.codeFace, metrics.sizeLook, lineLook.face]
}

function listCodeLines(code: string): string[] {
  if (code.endsWith('\n')) {
    const trailingBreakLength = 1
    const endIndex = code.length - trailingBreakLength
    const withoutTrailingBreak = code.slice(0, endIndex)

    return withoutTrailingBreak.split('\n')
  }

  return code.split('\n')
}

function readCodeLines(children: ReactNode): string[] | null {
  if (typeof children == 'string') {
    return listCodeLines(children)
  }

  return null
}

function isLineEmpty(children: ReactNode): boolean {
  if (children == null) {
    return true
  }

  if (children == '') {
    return true
  }

  if (Array.isArray(children) == false) {
    return false
  }

  const listedChildren = Children.toArray(children)

  return listedChildren.length == 0
}

function pickShownLine(children: ReactNode, isEmpty: boolean): ReactNode {
  if (isEmpty) {
    // A blank line keeps a glyph so the row does not collapse.
    return ' '
  }

  return children
}

function createLineKey(lineNumber: number, line: string) {
  return `${String(lineNumber)}:${line}`
}

function pickShownCopyLabel(
  isCopied: boolean,
  idleLabel: string,
  copiedLabel: string,
): string {
  if (isCopied) {
    return copiedLabel
  }

  return idleLabel
}

const SharedCodeBlockReading = createContext<CodeBlockReading>({
  size: 'md',
  wrap: false,
})

prepareStyles(createStyles)
