import { createContext, type ReactNode, useContext } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

type BreadcrumbDivider = 'chevron' | 'slash'
type BreadcrumbLook = 'text' | 'line' | 'button'

interface BreadcrumbShare {
  divider: BreadcrumbDivider
  look: BreadcrumbLook
}

// Set once on the trail so each separator and crumb can read them.
const sharedBreadcrumb = createContext<BreadcrumbShare>({
  divider: 'chevron',
  look: 'text',
})

const trailRuleWidth = 1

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
  plate: {
    paddingHorizontal: theme.actionGap,
    paddingVertical: theme.captionGap,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.secondary,
  },
  line: {
    alignSelf: 'stretch',
    paddingVertical: theme.actionGap,
    borderTopWidth: trailRuleWidth,
    borderBottomWidth: trailRuleWidth,
    borderColor: theme.border,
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

function pickTrailLook(
  look: BreadcrumbLook,
  style: StyleProp<ViewStyle> | undefined,
): StyleProp<ViewStyle> | null {
  const isLine = look == 'line'

  if (isLine) {
    return [looks.line, style]
  }

  const isStyleMissing = style == null

  if (isStyleMissing) {
    return null
  }

  return style
}

interface BreadcrumbProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  divider?: BreadcrumbDivider
  look?: BreadcrumbLook
  entrance?: EntrancePreset
}

export function Breadcrumb({
  children,
  style,
  divider = 'chevron',
  look = 'text',
  entrance = 'rise',
}: BreadcrumbProps) {
  const share: BreadcrumbShare = { divider, look }
  const trailLook = pickTrailLook(look, style)

  const isTrailLookMissing = trailLook == null

  if (isTrailLookMissing) {
    return (
      <Entrance preset={entrance}>
        <sharedBreadcrumb.Provider value={share}>
          <View accessibilityLabel="breadcrumb">{children}</View>
        </sharedBreadcrumb.Provider>
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance}>
      <sharedBreadcrumb.Provider value={share}>
        <View accessibilityLabel="breadcrumb" style={trailLook}>
          {children}
        </View>
      </sharedBreadcrumb.Provider>
    </Entrance>
  )
}

interface BreadcrumbListProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function BreadcrumbList({ children, style }: BreadcrumbListProps) {
  return <View style={[looks.list, style]}>{children}</View>
}

function pickCrumbLook(
  look: BreadcrumbLook,
  style: StyleProp<ViewStyle> | undefined,
): StyleProp<ViewStyle> {
  const isButton = look == 'button'

  if (isButton) {
    return [looks.crumb, looks.plate, style]
  }

  return [looks.crumb, style]
}

interface BreadcrumbItemProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function BreadcrumbItem({ children, style }: BreadcrumbItemProps) {
  const share = useContext(sharedBreadcrumb)
  const crumbLook = pickCrumbLook(share.look, style)

  return <View style={crumbLook}>{children}</View>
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

function pickDividerMark(divider: BreadcrumbDivider): string {
  switch (divider) {
    case 'chevron':
      return '›'

    case 'slash':
      return '/'
  }
}

interface MutedMarkProps {
  mark: ReactNode
}

function MutedMark({ mark }: MutedMarkProps) {
  return (
    <Text accessible={false} style={looks.mutedLabel}>
      {mark}
    </Text>
  )
}

function pickSeparatorChildren(
  children: ReactNode,
  divider: BreadcrumbDivider,
): ReactNode {
  const isChildrenMissing = children == null

  if (isChildrenMissing) {
    const dividerMark = pickDividerMark(divider)

    return <MutedMark mark={dividerMark} />
  }

  const isStringChild = typeof children == 'string'

  if (isStringChild) {
    return <MutedMark mark={children} />
  }

  return children
}

interface BreadcrumbSeparatorProps {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}

export function BreadcrumbSeparator({
  children,
  style,
}: BreadcrumbSeparatorProps) {
  const share = useContext(sharedBreadcrumb)
  const separatorChildren = pickSeparatorChildren(children, share.divider)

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
