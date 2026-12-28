import type { ReactNode } from 'react'
import {
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import { design } from 'touchmade/design'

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
    gap: design.dialogGap,
    padding: design.dialogPadding,
    borderRadius: design.radiusLarge,
    borderWidth,
    borderColor: design.border,
    backgroundColor: design.card,
  },
  menu: {
    padding: design.captionGap,
    borderRadius: design.radiusMedium,
    borderWidth,
    borderColor: design.border,
    backgroundColor: design.card,
  },
  row: {
    justifyContent: 'center',
    minHeight: design.controlHeightSmall,
    paddingHorizontal: design.actionGap,
    borderRadius: design.radiusMedium,
  },
  highlightedRow: {
    backgroundColor: design.accent,
  },
  rowLabel: {
    color: design.foreground,
    fontSize: design.labelSize,
  },
  destructiveLabel: {
    color: design.destructiveInk,
  },
  title: {
    color: design.foreground,
    fontSize: design.titleSize,
    fontWeight: '600',
  },
  note: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})
