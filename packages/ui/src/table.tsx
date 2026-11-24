import type { ReactNode } from 'react'
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native'

import { theme } from './theme'

const TABLE_BORDER_WIDTH = 1

const looks = StyleSheet.create({
  scroll: {
    width: '100%',
    alignSelf: 'stretch',
  },
  column: {
    width: '100%',
    flexDirection: 'column',
  },
  footer: {
    borderTopWidth: TABLE_BORDER_WIDTH,
    borderTopColor: theme.border,
    backgroundColor: theme.secondary,
  },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: TABLE_BORDER_WIDTH,
    borderBottomColor: theme.border,
  },
  lineSelected: {
    backgroundColor: theme.secondary,
  },
  head: {
    height: theme.controlHeightLarge,
    paddingHorizontal: theme.actionGap,
    justifyContent: 'center',
  },
  headLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  cell: {
    padding: theme.actionGap,
  },
  cellLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  caption: {
    marginTop: theme.dialogGap,
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})

interface CellLabelProps {
  children: ReactNode
  labelLook: StyleProp<TextStyle>
}

function CellLabel({ children, labelLook }: CellLabelProps) {
  const isStringChild = typeof children == 'string'

  if (isStringChild) {
    return <Text style={labelLook}>{children}</Text>
  }

  return children
}

interface TableProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function Table({ children, style }: TableProps) {
  return (
    <ScrollView horizontal style={[looks.scroll, style]}>
      <View style={looks.column}>{children}</View>
    </ScrollView>
  )
}

interface TableHeaderProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function TableHeader({ children, style }: TableHeaderProps) {
  const isStyleMissing = style == null

  if (isStyleMissing) {
    return <View>{children}</View>
  }

  return <View style={style}>{children}</View>
}

interface TableBodyProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function TableBody({ children, style }: TableBodyProps) {
  const isStyleMissing = style == null

  if (isStyleMissing) {
    return <View>{children}</View>
  }

  return <View style={style}>{children}</View>
}

interface TableFooterProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function TableFooter({ children, style }: TableFooterProps) {
  return <View style={[looks.footer, style]}>{children}</View>
}

interface TableRowProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  selected?: boolean
}

export function TableRow({
  children,
  style,
  selected = false,
}: TableRowProps) {
  const isSelected = selected

  if (isSelected) {
    return (
      <View style={[looks.line, looks.lineSelected, style]}>{children}</View>
    )
  }

  return <View style={[looks.line, style]}>{children}</View>
}

interface TableHeadProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function TableHead({ children, style }: TableHeadProps) {
  return (
    <View style={[looks.head, style]}>
      <CellLabel labelLook={looks.headLabel}>{children}</CellLabel>
    </View>
  )
}

interface TableCellProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function TableCell({ children, style }: TableCellProps) {
  return (
    <View style={[looks.cell, style]}>
      <CellLabel labelLook={looks.cellLabel}>{children}</CellLabel>
    </View>
  )
}

interface TableCaptionProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

export function TableCaption({ children, style }: TableCaptionProps) {
  return <Text style={[looks.caption, style]}>{children}</Text>
}
