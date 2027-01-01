// How a code block works. How it looks is in code-block.tsx.
import {
  Children,
  type ComponentType,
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
  type ViewStyle,
} from 'react-native'

import { copyText } from '../../device/copy-text'
import { keepLeftOnTheLeft } from '../../device/left-stays-left'
import { useSharedWords } from '../../hooks/use-words'
import type { EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../text/text'
import { type CodeLine, useCodeToCopy, useRememberedCode } from './code-to-copy'

export type CodeBlockVariant = 'default' | 'destructive'
export type CodeBlockSize = 'md' | 'sm'
export type CodeBlockLineVariant =
  'default' | 'added' | 'removed' | 'highlighted'

export interface CodeBlockProps {
  children: ReactNode
  variant?: CodeBlockVariant
  size?: CodeBlockSize
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export interface CodeBlockCopyButtonProps {
  // Without it, the text of the block it stands in.
  value?: string
  label?: string
  copiedLabel?: string
  onCopy?: (code: string) => void | Promise<void>
  style?: StyleProp<ViewStyle>
}

export interface CodeBlockContentProps {
  children: ReactNode
  wrap?: boolean
  lineNumbers?: boolean
  startLine?: number
  style?: StyleProp<ViewStyle>
}

export interface CodeBlockLineProps {
  children: ReactNode
  variant?: CodeBlockLineVariant
  style?: StyleProp<ViewStyle>
}

interface CodeBlockReading {
  size: CodeBlockSize
  wrap: boolean
}

const SharedCodeBlockReading = createContext<CodeBlockReading>({
  size: 'md',
  wrap: false,
})

// How the lines around this place are read: how large, and whether they wrap.
export function useCodeBlockReading(): CodeBlockReading {
  return useContext(SharedCodeBlockReading)
}

// What is left out stays as it is further out.
export function CodeReading({
  size,
  wrap,
  children,
}: {
  size?: CodeBlockSize
  wrap?: boolean
  children: ReactNode
}) {
  const reading = useCodeBlockReading()
  const nextReading = {
    size: size ?? reading.size,
    wrap: wrap ?? reading.wrap,
  }

  return (
    <SharedCodeBlockReading value={nextReading}>
      {children}
    </SharedCodeBlockReading>
  )
}

interface CodeScrollerProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  columnStyle: StyleProp<ViewStyle>
  wrap: boolean
}

// Lines that don't wrap are scrolled sideways. Code is read from the left in
// every language.
export function CodeScroller({
  children,
  style,
  columnStyle,
  wrap,
}: CodeScrollerProps) {
  return (
    <ScrollView
      contentContainerStyle={columnStyle}
      dir="ltr"
      horizontal={wrap == false}
      style={[keepLeftOnTheLeft(), style]}
    >
      {children}
    </ScrollView>
  )
}

interface CodeLinesProps {
  children: ReactNode
  lineNumbers: boolean
  startLine: number
  Line: CodeLine
  // A line with its number beside it.
  NumberedLine: ComponentType<{ children: ReactNode; lineNumber: number }>
}

// A text is cut into its lines. Lines of your own are only numbered.
export function CodeLines({
  children,
  lineNumbers,
  startLine,
  Line,
  NumberedLine,
}: CodeLinesProps) {
  useRememberedCode(children, Line)

  const codeLines = readCodeLines(children)

  if (codeLines != null) {
    return codeLines.map(function showCodeLine(line, offset) {
      const lineNumber = startLine + offset
      const lineKey = `${String(lineNumber)}:${line}`

      if (lineNumbers) {
        return (
          <NumberedLine key={lineKey} lineNumber={lineNumber}>
            <Line>{line}</Line>
          </NumberedLine>
        )
      }

      return <Line key={lineKey}>{line}</Line>
    })
  }

  if (lineNumbers == false) {
    return children
  }

  const childNodes = Children.toArray(children)

  return childNodes.map(function showNodeLine(child, offset) {
    const lineNumber = startLine + offset
    let shownChild = child

    if (typeof child == 'string') {
      shownChild = <Line>{child}</Line>
    }

    return (
      <NumberedLine key={String(lineNumber)} lineNumber={lineNumber}>
        {shownChild}
      </NumberedLine>
    )
  })
}

// The words of one line. A line that does not wrap stays one line.
export function CodeLineText({
  children,
  style,
}: {
  children: ReactNode
  style: React.ComponentProps<typeof Text>['style']
}) {
  const { wrap } = useCodeBlockReading()
  let numberOfLines: number | undefined

  if (wrap == false) {
    numberOfLines = 1
  }

  let shownLine = children

  if (isLineEmpty(children)) {
    // A blank line keeps a glyph so the row does not collapse.
    shownLine = ' '
  }

  return (
    <Text numberOfLines={numberOfLines} style={style}>
      {shownLine}
    </Text>
  )
}

interface CopyPressableProps extends CodeBlockCopyButtonProps {
  // What the button shows.
  children: (shown: { label: string; isCopied: boolean }) => ReactNode
}

const COPIED_HOLD_MILLISECONDS = 2000

export function CopyPressable({
  value: passedCode,
  label,
  copiedLabel,
  onCopy,
  style,
  children,
}: CopyPressableProps) {
  const words = useSharedWords({ copy: label, copied: copiedLabel })
  const codeOfBlock = useCodeToCopy()
  const code = passedCode ?? codeOfBlock
  const [isCopied, setIsCopied] = useState(false)

  useEffect(
    function holdCopiedMark() {
      if (isCopied == false) {
        return
      }

      function showIdleMark() {
        setIsCopied(false)
      }

      const copiedTimer = setTimeout(showIdleMark, COPIED_HOLD_MILLISECONDS)

      function stopCopiedHold() {
        clearTimeout(copiedTimer)
      }

      return stopCopiedHold
    },
    [isCopied],
  )

  async function handleCopyPress() {
    if (code == null || code == '') {
      const mistake = new Error(
        'CodeBlockCopyButton found no code in a CodeBlock around it, or a line drawn by your own component. Pass it as value.',
      )

      console.error(mistake)

      return
    }

    const didCopy = await copyText(code, onCopy)

    if (didCopy) {
      setIsCopied(true)
    }
  }

  let shownLabel = words.copy

  if (isCopied) {
    shownLabel = words.copied
  }

  return (
    <Pressable
      accessibilityLabel={shownLabel}
      accessibilityRole="button"
      aria-valuetext={code ?? undefined}
      onPress={handleCopyPress}
      style={style}
    >
      {children({ label: shownLabel, isCopied })}
    </Pressable>
  )
}

function readCodeLines(children: ReactNode): string[] | null {
  if (typeof children != 'string') {
    return null
  }

  if (children.endsWith('\n')) {
    const withoutTrailingBreak = children.slice(0, -1)

    return withoutTrailingBreak.split('\n')
  }

  return children.split('\n')
}

function isLineEmpty(children: ReactNode): boolean {
  if (children == null || children == '') {
    return true
  }

  if (Array.isArray(children) == false) {
    return false
  }

  const listedChildren = Children.toArray(children)

  return listedChildren.length == 0
}
