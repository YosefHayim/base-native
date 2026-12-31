import type { ReactNode } from 'react'
import {
  Platform,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { CheckMark } from '../../icons/check-mark'
import { Entrance } from '../../motion/entrance/entrance'
import { Text } from '../text/text'
import { CodeToCopy } from './code-to-copy'
import {
  type CodeBlockContentProps,
  type CodeBlockCopyButtonProps,
  type CodeBlockLineProps,
  type CodeBlockProps,
  CodeLines,
  CodeLineText,
  CodeReading,
  CodeScroller,
  CopyPressable,
  useCodeBlockReading,
} from './parts'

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

interface CodeBlockFooterProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function CodeBlock({
  children,
  variant = 'default',
  size = 'md',
  style,
  entrance,
}: CodeBlockProps) {
  const styles = useStyles(createStyles)

  return (
    <Entrance preset={entrance} style={[styles.frame, style]}>
      <CodeReading size={size}>
        <View
          style={[
            styles.block,
            variant == 'destructive' && styles.destructiveBlock,
          ]}
        >
          <CodeToCopy>{children}</CodeToCopy>
        </View>
      </CodeReading>
    </Entrance>
  )
}

export function CodeBlockHeader({ children, style }: CodeBlockHeaderProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.header, style]}>{children}</View>
}

export function CodeBlockTitle({ children, style }: CodeBlockTitleProps) {
  const styles = useStyles(createStyles)

  return (
    <Text numberOfLines={1} style={[styles.title, style]}>
      {children}
    </Text>
  )
}

export function CodeBlockActions({ children, style }: CodeBlockActionsProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.actions, style]}>{children}</View>
}

export function CodeBlockCopyButton({
  style,
  ...settings
}: CodeBlockCopyButtonProps) {
  const styles = useStyles(createStyles)

  return (
    <CopyPressable {...settings} style={[styles.copyButton, style]}>
      {function showCopyFace({ label, isCopied }) {
        return (
          <View style={styles.copyFace}>
            {isCopied && <CheckMark />}
            <Text style={styles.copyLabel}>{label}</Text>
          </View>
        )
      }}
    </CopyPressable>
  )
}

export function CodeBlockContent({
  children,
  wrap = false,
  lineNumbers = false,
  startLine = 1,
  style,
}: CodeBlockContentProps) {
  const styles = useStyles(createStyles)

  return (
    <CodeReading wrap={wrap}>
      <CodeScroller
        columnStyle={[
          styles.column,
          wrap == false && styles.columnStart,
          wrap && styles.columnStretch,
        ]}
        style={style}
        wrap={wrap}
      >
        <CodeLines
          Line={CodeBlockLine}
          NumberedLine={NumberedLine}
          lineNumbers={lineNumbers}
          startLine={startLine}
        >
          {children}
        </CodeLines>
      </CodeScroller>
    </CodeReading>
  )
}

export function CodeBlockLine({
  children,
  variant = 'default',
  style,
}: CodeBlockLineProps) {
  const styles = useStyles(createStyles)
  const { size, wrap } = useCodeBlockReading()
  const fills = {
    default: styles.linePlain,
    added: styles.lineAdded,
    removed: styles.lineRemoved,
    highlighted: styles.lineHighlighted,
  }

  return (
    <View
      dir="ltr"
      style={[
        styles.line,
        wrap && styles.lineWrap,
        size == 'md' && styles.lineFrame,
        size == 'sm' && styles.lineFrameSmall,
        fills[variant],
        style,
      ]}
    >
      <CodeLineText
        style={[
          styles.codeFace,
          wrap == false && styles.nowrapFace,
          wrap == false && Platform.OS == 'web' && webIndentLook,
          size == 'md' && styles.codeSize,
          size == 'sm' && styles.codeSizeSmall,
          variant == 'removed' && styles.removedFace,
        ]}
      >
        {children}
      </CodeLineText>
    </View>
  )
}

export function CodeBlockFooter({ children, style }: CodeBlockFooterProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.footer, style]}>{children}</View>
}

function NumberedLine({
  children,
  lineNumber,
}: {
  children: ReactNode
  lineNumber: number
}) {
  const styles = useStyles(createStyles)
  const { size, wrap } = useCodeBlockReading()

  return (
    <View
      dir="ltr"
      style={[styles.numberedLine, wrap && styles.numberedLineWrap]}
    >
      <Text
        style={[
          styles.lineNumber,
          size == 'md' && styles.codeSize,
          size == 'sm' && styles.codeSizeSmall,
        ]}
      >
        {lineNumber}
      </Text>
      <View style={[styles.codeSlot, wrap && styles.codeSlotWrap]}>
        {children}
      </View>
    </View>
  )
}

// A View does not pass the code size down to its text.
const CODE_DIRECTION = 'ltr'
const CODE_FONT_FAMILY = 'monospace'

// numberOfLines caps the line at the pane on web. A wide cap lets it scroll.
const NOWRAP_WIDTH_CAP = 100000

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
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
    },
    destructiveBlock: {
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
    copyFace: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    copyLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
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
    // Lets a wrapped line shrink to the pane instead of forcing the row wider.
    codeSlotWrap: {
      flexGrow: 1,
      flexShrink: 1,
      minWidth: 0,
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
      maxWidth: NOWRAP_WIDTH_CAP,
    },
  })

  return styles
}

prepareStyles(createStyles)
