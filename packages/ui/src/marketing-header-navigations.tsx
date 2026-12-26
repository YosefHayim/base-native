import { useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'

import { Button } from './button'
import { Entrance, type EntrancePreset } from './entrance'
import { ChevronDownMark } from './marks'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

type GroupMenuDesign =
  'dropdownWide' | 'twoColumn' | 'threeColumn' | 'fourColumn'

type FooterMenuDesign =
  | 'dropdownFooter'
  | 'twoColumnFooter'
  | 'threeColumnFooter'
  | 'fourColumnFooter'
  | 'slimFooter'

type SidebarMenuDesign =
  | 'twoColumnSidebar'
  | 'threeColumnSidebar'
  | 'fourColumnSidebar'
  | 'floatingSidebar'

type FeatureMenuDesign = 'dropdownFeature' | 'floatingFeature'

type SlimMenuDesign = 'floating' | 'slim'

type PostsMenuDesign = 'featuredPosts' | 'blogPosts'

export type MarketingHeaderDesign =
  | GroupMenuDesign
  | FooterMenuDesign
  | SidebarMenuDesign
  | FeatureMenuDesign
  | 'featureCards'
  | SlimMenuDesign
  | PostsMenuDesign

export interface MarketingHeaderLink {
  name: string
  badge?: string
  description?: string
}

export interface MarketingHeaderGroup {
  heading: string
  links: readonly MarketingHeaderLink[]
  name: string
}

export interface MarketingHeaderSpotlight {
  actionLabel: string
  body: string
  eyebrow: string
  imageLabel: string
  title: string
}

export interface MarketingHeaderCard {
  actionLabel: string
  body: string
  mark: string
  title: string
}

export interface MarketingHeaderPost {
  category: string
  imageLabel: string
  meta: string
  title: string
}

export interface MarketingHeaderFooter {
  note: string
  primaryLabel: string
  secondaryLabel: string
}

interface MarketingHeaderBase {
  brand: string
  links: readonly string[]
  primaryAction: string
  secondaryAction: string
  entrance?: EntrancePreset
  // A button inside the menu passes the title or words it belongs to.
  onPrimaryPress?: (from?: string) => void
  onSecondaryPress?: (from?: string) => void
  style?: StyleProp<ViewStyle>
}

interface PanelHandlers {
  onPrimaryPress: (from: string) => void
  onSecondaryPress: (from: string) => void
}

interface GroupMenuProps extends MarketingHeaderBase {
  design: GroupMenuDesign
  groups: readonly MarketingHeaderGroup[]
}

interface FooterMenuProps extends MarketingHeaderBase {
  design: FooterMenuDesign
  footer: MarketingHeaderFooter
  groups: readonly MarketingHeaderGroup[]
}

interface SidebarMenuProps extends MarketingHeaderBase {
  design: SidebarMenuDesign
  groups: readonly MarketingHeaderGroup[]
  sidebar: MarketingHeaderSpotlight
}

interface FeatureMenuProps extends MarketingHeaderBase {
  design: FeatureMenuDesign
  feature: MarketingHeaderSpotlight
  groups: readonly MarketingHeaderGroup[]
}

interface CardsMenuProps extends MarketingHeaderBase {
  cards: readonly MarketingHeaderCard[]
  design: 'featureCards'
}

interface SlimMenuProps extends MarketingHeaderBase {
  design: SlimMenuDesign
  groups: readonly MarketingHeaderGroup[]
}

interface PostsMenuProps extends MarketingHeaderBase {
  design: PostsMenuDesign
  posts: readonly MarketingHeaderPost[]
}

export type MarketingHeaderNavigationProps =
  | GroupMenuProps
  | FooterMenuProps
  | SidebarMenuProps
  | FeatureMenuProps
  | CardsMenuProps
  | SlimMenuProps
  | PostsMenuProps

interface PanelModel {
  cards: readonly MarketingHeaderCard[] | null
  columns: number
  feature: MarketingHeaderSpotlight | null
  footer: MarketingHeaderFooter | null
  groups: readonly MarketingHeaderGroup[]
  posts: readonly MarketingHeaderPost[] | null
  sidebar: MarketingHeaderSpotlight | null
}

interface TopLinkProps {
  isActive: boolean
  name: string
  onPick: (nextName: string) => void
}

function MarketingHeaderTopLink({ isActive, name, onPick }: TopLinkProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()

  function handlePress() {
    onPick(name)
  }

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityState={{ selected: isActive }}
      onPress={handlePress}
      style={[looks.topLink, pickTopLinkLook(isActive, looks)]}
    >
      <Text style={pickTopLinkLabelLook(isActive, looks)}>{name}</Text>
      <ChevronDownMark color={theme.mutedForeground} size={chevronSize} />
    </Pressable>
  )
}

export function MarketingHeaderNavigation(
  props: MarketingHeaderNavigationProps,
) {
  const looks = useLooks(describeLooks)
  const entrance = props.entrance ?? 'rise'
  const [activeName, setActiveName] = useState(function readInitialName() {
    return readFirstName(props.links)
  })

  const panel = readPanel(props, activeName)
  const viewport = useWindowDimensions()

  function pickLink(nextName: string) {
    setActiveName(nextName)
  }

  function handlePrimaryPress() {
    props.onPrimaryPress?.()
  }

  function handleSecondaryPress() {
    props.onSecondaryPress?.()
  }

  const panelHandlers: PanelHandlers = {
    onPrimaryPress(from) {
      props.onPrimaryPress?.(from)
    },
    onSecondaryPress(from) {
      props.onSecondaryPress?.(from)
    },
  }

  function showLink(name: string) {
    return (
      <MarketingHeaderTopLink
        key={name}
        isActive={name == activeName}
        name={name}
        onPick={pickLink}
      />
    )
  }

  const isNarrow = viewport.width < phoneWidthLimit

  const linkRow = (
    <View style={[looks.linkRow, isNarrow && looks.linkRowNarrow]}>
      {props.links.map(showLink)}
    </View>
  )

  const actions = (
    <View style={looks.actions}>
      <Button
        entrance="none"
        label={props.secondaryAction}
        onPress={handleSecondaryPress}
        size="small"
        variant="outline"
      />
      <Button
        entrance="none"
        label={props.primaryAction}
        onPress={handlePrimaryPress}
        size="small"
      />
    </View>
  )

  let barEnd = (
    <>
      {linkRow}
      {actions}
    </>
  )

  if (isNarrow) {
    barEnd = (
      <>
        {actions}
        {linkRow}
      </>
    )
  }

  return (
    <Entrance preset={entrance} style={looks.fill}>
      <View
        style={[looks.root, pickRootLook(props.design, looks), props.style]}
      >
        <View style={looks.bar}>
          <Text accessibilityRole="header" style={looks.brand}>
            {props.brand}
          </Text>

          {barEnd}
        </View>

        {showPanel(
          { panel, design: props.design, handlers: panelHandlers },
          looks,
        )}
      </View>
    </Entrance>
  )
}

const phoneWidthLimit = 700
const chevronSize = 12
const hairline = 1
const railWidth = 196
const spotlightImageHeight = 76
const spotlightMinHeight = 132
const columnMinWidth = 132

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    fill: {
      width: '100%',
    },
    root: {
      width: '100%',
      alignSelf: 'stretch',
      overflow: 'hidden',
      borderWidth: hairline,
      borderColor: theme.border,
      borderRadius: theme.radiusLarge,
      backgroundColor: theme.card,
    },
    rootFloating: {
      borderWidth: 0,
      backgroundColor: theme.transparent,
    },
    rootSlim: {
      borderBottomWidth: hairline,
      borderTopWidth: 0,
      borderLeftWidth: 0,
      borderRightWidth: 0,
      borderRadius: 0,
    },
    bar: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: theme.dialogGap,
      paddingHorizontal: theme.buttonPaddingLarge,
      paddingVertical: theme.actionGap,
      borderBottomWidth: hairline,
      borderBottomColor: theme.border,
    },
    brand: {
      flexGrow: 1,
      flexShrink: 1,
      color: theme.foreground,
      fontSize: theme.bodySize,
      fontWeight: '700',
    },
    linkRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: theme.actionGap,
    },
    linkRowNarrow: {
      width: '100%',
      marginStart: -theme.buttonPaddingSmall,
    },
    actions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: theme.actionGap,
    },
    topLink: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.captionGap / 2,
      minHeight: theme.controlHeightSmall,
      paddingHorizontal: theme.buttonPaddingSmall,
      borderRadius: theme.radiusMedium,
    },
    topLinkResting: {
      backgroundColor: theme.transparent,
    },
    topLinkActive: {
      backgroundColor: theme.secondary,
    },
    topLinkLabelResting: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    topLinkLabelActive: {
      color: theme.primaryInk,
      fontSize: theme.labelSize,
      fontWeight: '700',
    },
    panel: {
      width: '100%',
      paddingVertical: theme.dialogGap,
      paddingHorizontal: theme.buttonPaddingLarge,
      backgroundColor: theme.card,
    },
    panelFloating: {
      margin: theme.actionGap,
      borderWidth: hairline,
      borderColor: theme.border,
      borderRadius: theme.radiusLarge,
      backgroundColor: theme.card,
    },
    panelSlim: {
      paddingHorizontal: theme.buttonPaddingLarge,
      paddingVertical: theme.actionGap,
    },
    panelBody: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'flex-start',
      gap: theme.dialogGap,
    },
    panelMain: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 200,
    },
    groupRows: {
      gap: theme.dialogGap,
    },
    groupRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'flex-start',
      gap: theme.dialogGap,
    },
    group: {
      flexGrow: 1,
      flexShrink: 1,
      minWidth: columnMinWidth,
      gap: theme.captionGap,
    },
    groupHeading: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    groupLink: {
      gap: 2,
      paddingVertical: theme.captionGap / 2,
    },
    linkHeading: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.actionGap,
    },
    linkName: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    linkBadge: {
      color: theme.primaryInk,
      fontSize: theme.labelSize - 2,
      fontWeight: '700',
    },
    linkDescription: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize - 2,
    },
    spotlight: {
      width: railWidth,
      flexShrink: 0,
      gap: theme.captionGap,
      padding: theme.actionGap,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.secondary,
    },
    spotlightFeature: {
      width: railWidth,
      minHeight: spotlightMinHeight,
    },
    imageTile: {
      width: '100%',
      height: spotlightImageHeight,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.accent,
    },
    imageLabel: {
      color: theme.secondaryForeground,
      fontSize: theme.labelSize - 2,
      fontWeight: '600',
      textAlign: 'center',
    },
    eyebrow: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize - 2,
      fontWeight: '600',
    },
    spotlightTitle: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    spotlightBody: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize - 2,
    },
    cardGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.actionGap,
    },
    card: {
      flexGrow: 1,
      flexShrink: 1,
      minWidth: columnMinWidth,
      gap: theme.captionGap,
      padding: theme.actionGap,
      borderWidth: hairline,
      borderColor: theme.border,
      borderRadius: theme.radiusMedium,
    },
    cardMark: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize - 2,
      fontWeight: '700',
    },
    cardTitle: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    cardBody: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize - 2,
    },
    postLead: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.dialogGap,
      marginBottom: theme.actionGap,
      padding: theme.actionGap,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.secondary,
    },
    postLeadText: {
      flexGrow: 1,
      flexShrink: 1,
      gap: theme.captionGap / 2,
    },
    postList: {
      gap: theme.captionGap,
    },
    post: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: theme.actionGap,
      paddingBottom: theme.captionGap,
      borderBottomWidth: hairline,
      borderBottomColor: theme.border,
    },
    postCopy: {
      flexGrow: 1,
      flexShrink: 1,
      gap: 2,
    },
    postCategory: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize - 2,
      fontWeight: '600',
    },
    postTitle: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    postMeta: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize - 2,
    },
    footer: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.actionGap,
      marginTop: theme.actionGap,
      paddingTop: theme.actionGap,
      borderTopWidth: hairline,
      borderTopColor: theme.border,
    },
    footerNote: {
      flexGrow: 1,
      flexShrink: 1,
      color: theme.mutedForeground,
      fontSize: theme.labelSize - 2,
    },
    footerActions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: theme.actionGap,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickTopLinkLook(isActive: boolean, looks: Looks) {
  if (isActive) {
    return [looks.topLink, looks.topLinkActive]
  }

  return [looks.topLink, looks.topLinkResting]
}

function pickTopLinkLabelLook(isActive: boolean, looks: Looks) {
  if (isActive) {
    return looks.topLinkLabelActive
  }

  return looks.topLinkLabelResting
}

interface HeaderGroupProps {
  group: MarketingHeaderGroup
}

function HeaderGroup({ group }: HeaderGroupProps) {
  const looks = useLooks(describeLooks)

  function showGroupLink(link: MarketingHeaderLink) {
    const badge = link.badge
    const description = link.description

    return (
      <View key={link.name} style={looks.groupLink}>
        <View style={looks.linkHeading}>
          <Text style={looks.linkName}>{link.name}</Text>
          {badge == null ? null : <Text style={looks.linkBadge}>{badge}</Text>}
        </View>
        {description == null ? null : (
          <Text style={looks.linkDescription}>{description}</Text>
        )}
      </View>
    )
  }

  return (
    <View style={looks.group}>
      <Text style={looks.groupHeading}>{group.heading}</Text>
      {group.links.map(showGroupLink)}
    </View>
  )
}

function showGroupRows(panel: PanelModel, looks: Looks) {
  const rows = chunkGroups(panel.groups, panel.columns)

  function showGroup(group: MarketingHeaderGroup) {
    return <HeaderGroup group={group} key={group.heading} />
  }

  function showGroupRow(row: readonly MarketingHeaderGroup[], index: number) {
    return (
      <View key={index} style={looks.groupRow}>
        {row.map(showGroup)}
      </View>
    )
  }

  return <View style={looks.groupRows}>{rows.map(showGroupRow)}</View>
}

interface SpotlightParts {
  spotlight: MarketingHeaderSpotlight
  extraLook: ViewStyle | null
  handlers: PanelHandlers
}

function showSpotlight(
  { spotlight, extraLook, handlers }: SpotlightParts,
  looks: Looks,
) {
  function handleActionPress() {
    handlers.onPrimaryPress(spotlight.title)
  }

  return (
    <View style={[looks.spotlight, extraLook]}>
      <View style={looks.imageTile}>
        <Text style={looks.imageLabel}>{spotlight.imageLabel}</Text>
      </View>
      <Text style={looks.eyebrow}>{spotlight.eyebrow}</Text>
      <Text style={looks.spotlightTitle}>{spotlight.title}</Text>
      <Text style={looks.spotlightBody}>{spotlight.body}</Text>
      <Button
        entrance="none"
        label={spotlight.actionLabel}
        onPress={handleActionPress}
        size="small"
        variant="link"
      />
    </View>
  )
}

function showCards(
  cards: readonly MarketingHeaderCard[],
  handlers: PanelHandlers,
  looks: Looks,
) {
  function showCard(card: MarketingHeaderCard) {
    function handleActionPress() {
      handlers.onPrimaryPress(card.title)
    }

    return (
      <View key={card.title} style={looks.card}>
        <Text style={looks.cardMark}>{card.mark}</Text>
        <Text style={looks.cardTitle}>{card.title}</Text>
        <Text style={looks.cardBody}>{card.body}</Text>
        <Button
          entrance="none"
          label={card.actionLabel}
          onPress={handleActionPress}
          size="small"
          variant="link"
        />
      </View>
    )
  }

  return <View style={looks.cardGrid}>{cards.map(showCard)}</View>
}

function showPostLead(post: MarketingHeaderPost, looks: Looks) {
  return (
    <View style={looks.postLead}>
      <View style={looks.imageTile}>
        <Text style={looks.imageLabel}>{post.imageLabel}</Text>
      </View>
      <View style={looks.postLeadText}>
        <Text style={looks.postCategory}>{post.category}</Text>
        <Text style={looks.postTitle}>{post.title}</Text>
        <Text style={looks.postMeta}>{post.meta}</Text>
      </View>
    </View>
  )
}

function showPosts(
  posts: readonly MarketingHeaderPost[],
  isFeatured: boolean,
  looks: Looks,
) {
  const lead = posts[0]

  const shownLead =
    isFeatured && lead != null ? showPostLead(lead, looks) : null

  return (
    <View>
      {shownLead}
      <View style={looks.postList}>
        {posts.map(function showPost(post) {
          return (
            <View key={post.title} style={looks.post}>
              <View style={looks.postCopy}>
                <Text style={looks.postCategory}>{post.category}</Text>
                <Text style={looks.postTitle}>{post.title}</Text>
              </View>
              <Text style={looks.postMeta}>{post.meta}</Text>
            </View>
          )
        })}
      </View>
    </View>
  )
}

function showFooter(
  footer: MarketingHeaderFooter,
  handlers: PanelHandlers,
  looks: Looks,
) {
  function handlePrimaryPress() {
    handlers.onPrimaryPress(footer.primaryLabel)
  }

  function handleSecondaryPress() {
    handlers.onSecondaryPress(footer.secondaryLabel)
  }

  return (
    <View style={looks.footer}>
      <Text style={looks.footerNote}>{footer.note}</Text>
      <View style={looks.footerActions}>
        <Button
          entrance="none"
          label={footer.secondaryLabel}
          onPress={handleSecondaryPress}
          size="small"
          variant="ghost"
        />
        <Button
          entrance="none"
          label={footer.primaryLabel}
          onPress={handlePrimaryPress}
          size="small"
          variant="link"
        />
      </View>
    </View>
  )
}

interface PanelParts {
  panel: PanelModel
  design: MarketingHeaderDesign
  handlers: PanelHandlers
}

function showPanel({ panel, design, handlers }: PanelParts, looks: Looks) {
  const cards = panel.cards
  const feature = panel.feature
  const posts = panel.posts
  const sidebar = panel.sidebar

  const shownGroups =
    panel.groups.length > 0 ? showGroupRows(panel, looks) : null
  const shownCards = cards == null ? null : showCards(cards, handlers, looks)
  const shownPosts =
    posts == null ? null : showPosts(posts, design == 'featuredPosts', looks)
  const shownFeature =
    feature == null
      ? null
      : showSpotlight(
          { spotlight: feature, extraLook: looks.spotlightFeature, handlers },
          looks,
        )
  const shownSidebar =
    sidebar == null
      ? null
      : showSpotlight({ spotlight: sidebar, extraLook: null, handlers }, looks)
  const shownFooter =
    panel.footer == null ? null : showFooter(panel.footer, handlers, looks)

  return (
    <View style={[looks.panel, pickPanelLook(design, looks)]}>
      <View style={looks.panelBody}>
        <View style={looks.panelMain}>
          {shownGroups}
          {shownCards}
          {shownPosts}
          {shownFeature}
        </View>
        {shownSidebar}
      </View>
      {shownFooter}
    </View>
  )
}

function isFloatingDesign(design: MarketingHeaderDesign): boolean {
  switch (design) {
    case 'floating':
    case 'floatingFeature':
    case 'floatingSidebar':
      return true

    case 'dropdownFooter':
    case 'dropdownFeature':
    case 'dropdownWide':
    case 'featureCards':
    case 'featuredPosts':
    case 'blogPosts':
    case 'fourColumn':
    case 'fourColumnFooter':
    case 'fourColumnSidebar':
    case 'slim':
    case 'slimFooter':
    case 'threeColumn':
    case 'threeColumnFooter':
    case 'threeColumnSidebar':
    case 'twoColumn':
    case 'twoColumnFooter':
    case 'twoColumnSidebar':
      return false
  }
}

function isSlimDesign(design: MarketingHeaderDesign): boolean {
  switch (design) {
    case 'slim':
    case 'slimFooter':
      return true

    case 'dropdownFooter':
    case 'dropdownFeature':
    case 'dropdownWide':
    case 'featureCards':
    case 'featuredPosts':
    case 'blogPosts':
    case 'floating':
    case 'floatingFeature':
    case 'floatingSidebar':
    case 'fourColumn':
    case 'fourColumnFooter':
    case 'fourColumnSidebar':
    case 'threeColumn':
    case 'threeColumnFooter':
    case 'threeColumnSidebar':
    case 'twoColumn':
    case 'twoColumnFooter':
    case 'twoColumnSidebar':
      return false
  }
}

function pickRootLook(design: MarketingHeaderDesign, looks: Looks) {
  const isFloating = isFloatingDesign(design)

  if (isFloating) {
    return looks.rootFloating
  }

  const isSlim = isSlimDesign(design)

  if (isSlim) {
    return looks.rootSlim
  }

  return null
}

function pickPanelLook(design: MarketingHeaderDesign, looks: Looks) {
  const isFloating = isFloatingDesign(design)

  if (isFloating) {
    return looks.panelFloating
  }

  const isSlim = isSlimDesign(design)

  if (isSlim) {
    return looks.panelSlim
  }

  return null
}

export function pickColumnCount(design: MarketingHeaderDesign): number {
  switch (design) {
    case 'dropdownWide':
    case 'threeColumn':
    case 'threeColumnFooter':
    case 'threeColumnSidebar':
      return 3

    case 'fourColumn':
    case 'fourColumnFooter':
    case 'fourColumnSidebar':
      return 4

    case 'blogPosts':
    case 'dropdownFeature':
    case 'dropdownFooter':
    case 'featureCards':
    case 'featuredPosts':
    case 'floating':
    case 'floatingFeature':
    case 'floatingSidebar':
    case 'slim':
    case 'slimFooter':
    case 'twoColumn':
    case 'twoColumnFooter':
    case 'twoColumnSidebar':
      return 2
  }
}

export function pickShownGroups(
  groups: readonly MarketingHeaderGroup[],
  activeName: string,
): readonly MarketingHeaderGroup[] {
  function hasActiveName(group: MarketingHeaderGroup) {
    return group.name == activeName
  }

  const chosen = groups.filter(hasActiveName)

  if (chosen.length > 0) {
    return chosen
  }

  return groups
}

export function chunkGroups(
  groups: readonly MarketingHeaderGroup[],
  columnCount: number,
): readonly (readonly MarketingHeaderGroup[])[] {
  const columns = Math.max(columnCount, 1)
  const rows: MarketingHeaderGroup[][] = []

  for (let index = 0; index < groups.length; index += columns) {
    rows.push(groups.slice(index, index + columns))
  }

  return rows
}

function readPanel(
  props: MarketingHeaderNavigationProps,
  activeName: string,
): PanelModel {
  function makeModel(
    model: Partial<PanelModel> & {
      columns: number
      groups: readonly MarketingHeaderGroup[]
    },
  ): PanelModel {
    return {
      cards: model.cards ?? null,
      columns: model.columns,
      feature: model.feature ?? null,
      footer: model.footer ?? null,
      groups: model.groups,
      posts: model.posts ?? null,
      sidebar: model.sidebar ?? null,
    }
  }

  switch (props.design) {
    case 'dropdownWide':
    case 'twoColumn':
    case 'threeColumn':
    case 'fourColumn':
      return makeModel({
        columns: pickColumnCount(props.design),
        groups: pickShownGroups(props.groups, activeName),
      })

    case 'dropdownFooter':
    case 'twoColumnFooter':
    case 'threeColumnFooter':
    case 'fourColumnFooter':
    case 'slimFooter':
      return makeModel({
        columns: pickColumnCount(props.design),
        footer: props.footer,
        groups: pickShownGroups(props.groups, activeName),
      })

    case 'twoColumnSidebar':
    case 'threeColumnSidebar':
    case 'fourColumnSidebar':
    case 'floatingSidebar':
      return makeModel({
        columns: pickColumnCount(props.design),
        groups: pickShownGroups(props.groups, activeName),
        sidebar: props.sidebar,
      })

    case 'dropdownFeature':
    case 'floatingFeature':
      return makeModel({
        columns: pickColumnCount(props.design),
        feature: props.feature,
        groups: pickShownGroups(props.groups, activeName),
      })

    case 'floating':
    case 'slim':
      return makeModel({
        columns: pickColumnCount(props.design),
        groups: pickShownGroups(props.groups, activeName),
      })

    case 'featureCards':
      return makeModel({ cards: props.cards, columns: 3, groups: [] })

    case 'featuredPosts':
    case 'blogPosts':
      return makeModel({ columns: 2, groups: [], posts: props.posts })
  }
}

function readFirstName(links: readonly string[]): string {
  const firstName = links[0]

  if (firstName == null) {
    throw new Error('Marketing header navigation needs at least one link')
  }

  return firstName
}

prepareLooks(describeLooks)
