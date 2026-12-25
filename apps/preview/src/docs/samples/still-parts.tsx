import { theme } from 'base-native/theme'
import type { ReactNode } from 'react'
import {
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

interface StillPartProps {
  children: ReactNode
}

interface StillRowProps {
  label: string
  isHighlighted?: boolean
  isDestructive?: boolean
}

export function StillCard({ children }: StillPartProps) {
  return <View style={looks.card}>{children}</View>
}

export function StillMenu({ children }: StillPartProps) {
  return <View style={looks.menu}>{children}</View>
}

export function StillRow({
  label,
  isHighlighted,
  isDestructive,
}: StillRowProps) {
  const rowLooks: StyleProp<ViewStyle>[] = [looks.row]
  const labelLooks: StyleProp<TextStyle>[] = [looks.rowLabel]

  if (isHighlighted) {
    rowLooks.push(looks.highlightedRow)
  }

  if (isDestructive) {
    labelLooks.push(looks.destructiveLabel)
  }

  return (
    <View style={rowLooks}>
      <Text style={labelLooks}>{label}</Text>
    </View>
  )
}

export function StillTitle({ children }: StillPartProps) {
  return <Text style={looks.title}>{children}</Text>
}

export function StillNote({ children }: StillPartProps) {
  return <Text style={looks.note}>{children}</Text>
}

const borderWidth = 1

const looks = StyleSheet.create({
  card: {
    alignSelf: 'stretch',
    gap: theme.dialogGap,
    padding: theme.dialogPadding,
    borderRadius: theme.radiusLarge,
    borderWidth,
    borderColor: theme.border,
    backgroundColor: theme.card,
  },
  menu: {
    padding: theme.captionGap,
    borderRadius: theme.radiusMedium,
    borderWidth,
    borderColor: theme.border,
    backgroundColor: theme.card,
  },
  row: {
    justifyContent: 'center',
    minHeight: theme.controlHeightSmall,
    paddingHorizontal: theme.actionGap,
    borderRadius: theme.radiusMedium,
  },
  highlightedRow: {
    backgroundColor: theme.accent,
  },
  rowLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  destructiveLabel: {
    color: theme.destructive,
  },
  title: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  note: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})
