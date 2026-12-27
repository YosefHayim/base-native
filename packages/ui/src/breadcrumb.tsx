import { createContext, type ReactNode, useContext } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import { ChevronRightMark, EllipsisMark } from './marks'
import { Text } from './text'
import { useWords } from './use-words'

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
  interface WordsOfControls {
    breadcrumb: BreadcrumbWords
  }
}

interface BreadcrumbWords {
  breadcrumb: string
  more: string
}

const englishWords = {
  // Only heard, with a screen reader.
  breadcrumb: 'breadcrumb',
  more: 'More',
}

type BreadcrumbDivider = 'chevron' | 'slash'
type BreadcrumbVariant = 'text' | 'line' | 'button'

interface BreadcrumbShare {
  divider: BreadcrumbDivider
  look: BreadcrumbVariant
}

interface BreadcrumbProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  divider?: BreadcrumbDivider
  variant?: BreadcrumbVariant
  entrance?: EntrancePreset
}

interface BreadcrumbListProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface BreadcrumbItemProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface BreadcrumbLinkLabelProps {
  children: ReactNode
}

interface BreadcrumbLinkProps {
  children: ReactNode
  onPress?: () => void
  style?: StyleProp<ViewStyle>
}

interface BreadcrumbPageProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface MutedMarkProps {
  mark: ReactNode
}

interface DividerMarkProps {
  divider: BreadcrumbDivider
}

interface BreadcrumbSeparatorProps {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}

interface BreadcrumbEllipsisProps {
  style?: StyleProp<ViewStyle>
}

export function Breadcrumb({
  children,
  style,
  divider = 'chevron',
  variant = 'text',
  entrance,
}: BreadcrumbProps) {
  const looks = useLooks(describeLooks)
  const share: BreadcrumbShare = { divider, look: variant }
  const trailLook = pickTrailLook(variant, style, looks)
  const words = useWords('breadcrumb', englishWords)

  const isTrailLookMissing = trailLook == null

  if (isTrailLookMissing) {
    return (
      <Entrance preset={entrance}>
        <sharedBreadcrumb.Provider value={share}>
          <View accessibilityLabel={words.breadcrumb}>{children}</View>
        </sharedBreadcrumb.Provider>
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance}>
      <sharedBreadcrumb.Provider value={share}>
        <View accessibilityLabel={words.breadcrumb} style={trailLook}>
          {children}
        </View>
      </sharedBreadcrumb.Provider>
    </Entrance>
  )
}

export function BreadcrumbList({ children, style }: BreadcrumbListProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.list, style]}>{children}</View>
}

export function BreadcrumbItem({ children, style }: BreadcrumbItemProps) {
  const looks = useLooks(describeLooks)
  const share = useContext(sharedBreadcrumb)
  const crumbLook = pickCrumbLook(share.look, style, looks)

  return <View style={crumbLook}>{children}</View>
}

function BreadcrumbLinkLabel({ children }: BreadcrumbLinkLabelProps) {
  const looks = useLooks(describeLooks)
  const isStringChild = typeof children == 'string'

  if (isStringChild) {
    return <Text style={looks.mutedLabel}>{children}</Text>
  }

  return children
}

export function BreadcrumbLink({
  children,
  onPress,
  style,
}: BreadcrumbLinkProps) {
  const looks = useLooks(describeLooks)

  function handleLinkPress() {
    const isMissingPress = onPress == null

    if (isMissingPress) {
      return
    }

    onPress()
  }

  function pickLinkLook({ pressed }: PressableStateCallbackType) {
    if (pressed) {
      return [looks.link, looks.linkPressed, style]
    }

    return [looks.link, style]
  }

  return (
    <Pressable
      accessibilityRole="link"
      onPress={handleLinkPress}
      style={pickLinkLook}
    >
      <BreadcrumbLinkLabel>{children}</BreadcrumbLinkLabel>
    </Pressable>
  )
}

export function BreadcrumbPage({ children, style }: BreadcrumbPageProps) {
  const looks = useLooks(describeLooks)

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

function MutedMark({ mark }: MutedMarkProps) {
  const looks = useLooks(describeLooks)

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
    return <DividerMark divider={divider} />
  }

  const isStringChild = typeof children == 'string'

  if (isStringChild) {
    return <MutedMark mark={children} />
  }

  return children
}

export function BreadcrumbSeparator({
  children,
  style,
}: BreadcrumbSeparatorProps) {
  const looks = useLooks(describeLooks)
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

export function BreadcrumbEllipsis({ style }: BreadcrumbEllipsisProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const words = useWords('breadcrumb', englishWords)

  return (
    <View
      accessibilityLabel={words.more}
      accessible={true}
      style={[looks.markRow, style]}
    >
      <EllipsisMark color={design.mutedForeground} />
    </View>
  )
}

const trailRuleWidth = 1

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    list: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: design.captionGap,
    },
    crumb: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
    },
    plate: {
      paddingHorizontal: design.actionGap,
      paddingVertical: design.captionGap,
      borderRadius: design.radiusMedium,
      backgroundColor: design.secondary,
    },
    line: {
      alignSelf: 'stretch',
      paddingVertical: design.actionGap,
      borderTopWidth: trailRuleWidth,
      borderBottomWidth: trailRuleWidth,
      borderColor: design.border,
    },
    link: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    linkPressed: {
      opacity: 0.6,
    },
    markRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    mutedLabel: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    pageLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickTrailLook(
  look: BreadcrumbVariant,
  style: StyleProp<ViewStyle> | undefined,
  looks: Looks,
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

function pickCrumbLook(
  look: BreadcrumbVariant,
  style: StyleProp<ViewStyle> | undefined,
  looks: Looks,
): StyleProp<ViewStyle> {
  const isButton = look == 'button'

  if (isButton) {
    return [looks.crumb, looks.plate, style]
  }

  return [looks.crumb, style]
}

function DividerMark({ divider }: DividerMarkProps) {
  const design = useDesign()
  const isChevron = divider == 'chevron'

  if (isChevron) {
    return <ChevronRightMark color={design.mutedForeground} />
  }

  return <MutedMark mark="/" />
}

// Set once on the trail so each separator and crumb can read them.
const sharedBreadcrumb = createContext<BreadcrumbShare>({
  divider: 'chevron',
  look: 'text',
})

prepareLooks(describeLooks)
