import type { ReactNode } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { theme } from './theme'

const looks = StyleSheet.create({
  list: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.captionGap,
  },
  crumb: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.captionGap,
  },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  markRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mutedLabel: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  pageLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
})

interface BreadcrumbProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function Breadcrumb({ children, style }: BreadcrumbProps) {
  const isStyleMissing = style == null

  if (isStyleMissing) {
    return <View accessibilityLabel="breadcrumb">{children}</View>
  }

  return (
    <View accessibilityLabel="breadcrumb" style={style}>
      {children}
    </View>
  )
}

interface BreadcrumbListProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function BreadcrumbList({ children, style }: BreadcrumbListProps) {
  return <View style={[looks.list, style]}>{children}</View>
}

interface BreadcrumbItemProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function BreadcrumbItem({ children, style }: BreadcrumbItemProps) {
  return <View style={[looks.crumb, style]}>{children}</View>
}

interface BreadcrumbLinkLabelProps {
  children: ReactNode
}

function BreadcrumbLinkLabel({ children }: BreadcrumbLinkLabelProps) {
  const isStringChild = typeof children == 'string'

  if (isStringChild) {
    return <Text style={looks.mutedLabel}>{children}</Text>
  }

  return children
}

interface BreadcrumbLinkProps {
  children: ReactNode
  onPress?: () => void
  style?: StyleProp<ViewStyle>
}

export function BreadcrumbLink({
  children,
  onPress,
  style,
}: BreadcrumbLinkProps) {
  function handleLinkPress() {
    const isMissingPress = onPress == null

    if (isMissingPress) {
      return
    }

    onPress()
  }

  return (
    <Pressable
      accessibilityRole="link"
      onPress={handleLinkPress}
      style={[looks.link, style]}
    >
      <BreadcrumbLinkLabel>{children}</BreadcrumbLinkLabel>
    </Pressable>
  )
}

interface BreadcrumbPageProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

export function BreadcrumbPage({ children, style }: BreadcrumbPageProps) {
  return (
    <Text
      accessibilityRole="link"
      accessibilityState={{ disabled: true }}
      style={[looks.pageLabel, style]}
    >
      {children}
    </Text>
  )
}

interface BreadcrumbSeparatorProps {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}

function pickSeparatorChildren(children: ReactNode) {
  const isChildrenMissing = children == null

  if (isChildrenMissing) {
    return (
      <Text accessible={false} style={looks.mutedLabel}>
        ›
      </Text>
    )
  }

  const isStringChild = typeof children == 'string'

  if (isStringChild) {
    return (
      <Text accessible={false} style={looks.mutedLabel}>
        {children}
      </Text>
    )
  }

  return children
}

export function BreadcrumbSeparator({
  children,
  style,
}: BreadcrumbSeparatorProps) {
  const separatorChildren = pickSeparatorChildren(children)

  return (
    <View
      accessibilityRole="none"
      accessible={false}
      style={[looks.markRow, style]}
    >
      {separatorChildren}
    </View>
  )
}

interface BreadcrumbEllipsisProps {
  style?: StyleProp<ViewStyle>
}

export function BreadcrumbEllipsis({ style }: BreadcrumbEllipsisProps) {
  return (
    <View
      accessibilityLabel="More"
      accessible={true}
      style={[looks.markRow, style]}
    >
      <Text accessible={false} style={looks.mutedLabel}>
        …
      </Text>
    </View>
  )
}
