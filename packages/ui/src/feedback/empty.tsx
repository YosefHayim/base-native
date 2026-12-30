import type { ReactNode } from 'react'
import {
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'

interface EmptyProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function Empty({ children, style, entrance }: EmptyProps) {
  const styles = useStyles(createStyles)

  return (
    <Entrance preset={entrance} style={[styles.empty, style]}>
      {children}
    </Entrance>
  )
}

interface EmptyPartProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function EmptyHeader({ children, style }: EmptyPartProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.header, style]}>{children}</View>
}

type EmptyMediaVariant = 'default' | 'icon'

interface EmptyMediaProps extends EmptyPartProps {
  variant?: EmptyMediaVariant
}

export function EmptyMedia({
  children,
  style,
  variant = 'default',
}: EmptyMediaProps) {
  const styles = useStyles(createStyles)

  if (variant == 'default') {
    return <View style={[styles.picture, style]}>{children}</View>
  }

  // The place of the first row, still open: a dashed line stands for what isn't
  // there yet.
  return (
    <View style={styles.firstRow}>
      <View style={[styles.plate, style]}>{children}</View>

      <View style={styles.unwrittenLines}>
        <View style={[styles.unwrittenLine, styles.unwrittenTitle]} />
        <View style={[styles.unwrittenLine, styles.unwrittenDetail]} />
      </View>
    </View>
  )
}

interface EmptyWordsProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

export function EmptyTitle({ children, style }: EmptyWordsProps) {
  const styles = useStyles(createStyles)

  return (
    <Text aria-level={3} role="heading" style={[styles.title, style]}>
      {children}
    </Text>
  )
}

export function EmptyDescription({ children, style }: EmptyWordsProps) {
  const styles = useStyles(createStyles)

  return <Text style={[styles.description, style]}>{children}</Text>
}

export function EmptyContent({ children, style }: EmptyPartProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.content, style]}>{children}</View>
}

const ROW_WIDTH = 208
const ROW_EDGE = 8
const LINE_HEIGHT = 8
// About fifty letters, so a long line stays easy to read.
const WORDS_WIDTH = 360

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    empty: {
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.dialogGap,
      width: '100%',
      padding: design.dialogPadding,
    },
    header: {
      alignItems: 'center',
      gap: design.captionGap,
      width: '100%',
      maxWidth: WORDS_WIDTH,
    },
    picture: {
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: design.captionGap,
    },
    firstRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.dialogGap - design.captionGap,
      width: ROW_WIDTH,
      maxWidth: '100%',
      marginBottom: design.actionGap,
      padding: ROW_EDGE,
      borderWidth: 1,
      borderStyle: 'dashed',
      borderColor: design.emptyControl,
      borderRadius: design.radiusLarge,
    },
    plate: {
      flexShrink: 0,
      alignItems: 'center',
      justifyContent: 'center',
      width: design.controlHeightLarge,
      height: design.controlHeightLarge,
      borderRadius: Math.max(design.radiusLarge - 4, 0),
      backgroundColor: design.secondary,
    },
    unwrittenLines: {
      flex: 1,
      gap: design.actionGap,
    },
    unwrittenLine: {
      height: LINE_HEIGHT,
      borderRadius: Math.min(design.radiusMedium, LINE_HEIGHT / 2),
      backgroundColor: design.secondary,
    },
    unwrittenTitle: {
      width: '80%',
    },
    unwrittenDetail: {
      width: '50%',
    },
    title: {
      // As wide as its room, so a long word breaks inside it.
      alignSelf: 'stretch',
      color: design.foreground,
      fontSize: design.titleSize,
      lineHeight: design.titleSize + 6,
      fontWeight: '600',
      textAlign: 'center',
    },
    description: {
      alignSelf: 'stretch',
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize + 6,
      textAlign: 'center',
    },
    content: {
      alignItems: 'center',
      gap: design.actionGap,
      width: '100%',
    },
  })

  return styles
}

prepareStyles(createStyles)
