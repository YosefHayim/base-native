import { type ReactElement, useState } from 'react'
import {
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import { Badge } from './badge'
import { Button } from './button'
import { Entrance, type EntrancePreset } from './entrance'
import { TextField } from './text-field'
import { theme } from './theme'

export type MarketingBlogListingLayout =
  | 'standardGrid'
  | 'featuredHero'
  | 'sidebarList'
  | 'magazine'
  | 'minimal'
  | 'categoryTabs'
  | 'darkBrand'
  | 'editorial'
  | 'newsletterSplit'
  | 'archive'

export interface MarketingBlogPost {
  author: string
  category: string
  coverLabel: string
  date: string
  excerpt: string
  id: string
  isFeatured?: boolean
  readTime: string
  title: string
}

export interface MarketingBlogArchiveGroup {
  entries: readonly string[]
  id: string
  label: string
}

export interface MarketingBlogListingProps {
  allCategoryLabel: string
  archiveGroups: readonly MarketingBlogArchiveGroup[]
  categories: readonly string[]
  filterConfirmation: string
  footerLinks: readonly string[]
  footerNote: string
  heroAction: string
  heroCaption: string
  heroIntro: string
  heroTitle: string
  layout: MarketingBlogListingLayout
  loadMoreConfirmation: string
  loadMoreLabel: string
  menuLabels: readonly string[]
  newsletterAction: string
  newsletterConfirmation: string
  newsletterDescription: string
  newsletterEmailLabel: string
  newsletterPlaceholder: string
  newsletterTitle: string
  noResults: string
  postListTitle: string
  posts: readonly MarketingBlogPost[]
  primaryAction: string
  productName: string
  recentTitle: string
  searchLabel: string
  searchPlaceholder: string
  secondaryAction: string
  sidebarLines: readonly string[]
  sidebarTitle: string
  entrance?: EntrancePreset
}

type CoverTone = 'light' | 'accent' | 'dark'
type FeedFlow = 'grid' | 'compact' | 'rows' | 'list'
type IntroAlign = 'left' | 'center'
type IntroTone = 'light' | 'dark'

interface ScreenProps {
  screen: MarketingBlogListingProps
}

interface MastheadProps extends ScreenProps {
  isDark: boolean
}

interface CoverProps {
  label: string
  style?: StyleProp<ViewStyle>
  tone: CoverTone
}

interface ByLineProps {
  post: MarketingBlogPost
}

interface CardProps {
  compact: boolean
  post: MarketingBlogPost
}

interface IntroProps extends ScreenProps {
  align: IntroAlign
  tone: IntroTone
}

interface ConfirmationProps {
  line: string | null
}

interface CategoryBarProps {
  activeCategory: string | null
  allLabel: string
  categories: readonly string[]
  onPick: (category: string) => void
}

interface CategoryChipProps {
  isActive: boolean
  label: string
  onPick: (category: string) => void
}

interface FeedProps extends ScreenProps {
  flow: FeedFlow
  showSearch: boolean
}

interface SidebarProps extends ScreenProps {
  isRail?: boolean
}

interface NewsletterProps extends ScreenProps {
  isPanel: boolean
}

interface FooterProps extends ScreenProps {
  isDark: boolean
}

interface ArchiveGroupProps {
  group: MarketingBlogArchiveGroup
}

function ConfirmationLine({ line }: ConfirmationProps) {
  const isLineMissing = line == null

  if (isLineMissing) {
    return null
  }

  return (
    <Text accessibilityLiveRegion="polite" style={looks.confirmation}>
      {line}
    </Text>
  )
}

function ByLine({ post }: ByLineProps) {
  return (
    <View style={looks.byLine}>
      <Text style={looks.author}>{post.author}</Text>
      <Text style={looks.meta}>{post.date}</Text>
      <Text style={looks.meta}>{post.readTime}</Text>
    </View>
  )
}

function Cover({ label, style, tone }: CoverProps) {
  const chosenLook = pickCoverLook(tone)

  return (
    <View style={[looks.cover, chosenLook.plate, style]}>
      <Text style={chosenLook.label}>{label}</Text>
    </View>
  )
}

function CategoryChip({ isActive, label, onPick }: CategoryChipProps) {
  function handlePress() {
    onPick(label)
  }

  return (
    <Button
      label={label}
      entrance="none"
      onPress={handlePress}
      size="small"
      variant={isActive ? 'primary' : 'outline'}
    />
  )
}

function CategoryBar({
  activeCategory,
  allLabel,
  categories,
  onPick,
}: CategoryBarProps) {
  const labels = [allLabel, ...categories]

  function showChip(label: string) {
    return (
      <CategoryChip
        key={label}
        isActive={label == activeCategory}
        label={label}
        onPick={onPick}
      />
    )
  }

  return <View style={looks.categoryRow}>{labels.map(showChip)}</View>
}

function PostCard({ compact, post }: CardProps) {
  return (
    <View style={compact ? looks.cardCompact : looks.card}>
      <Cover label={post.coverLabel} tone="light" />

      <View style={looks.cardBody}>
        <Badge entrance="none" variant="secondary">
          {post.category}
        </Badge>

        <Text style={looks.postTitle}>{post.title}</Text>

        {compact == false && (
          <Text style={looks.postExcerpt}>{post.excerpt}</Text>
        )}

        <ByLine post={post} />
      </View>
    </View>
  )
}

function PostRow({ post }: ByLineProps) {
  return (
    <View style={looks.row}>
      <Cover label={post.coverLabel} tone="accent" />

      <View style={looks.rowBody}>
        <Text style={looks.rowCategory}>{post.category}</Text>
        <Text style={looks.rowTitle}>{post.title}</Text>
        <Text style={looks.postExcerpt}>{post.excerpt}</Text>
        <ByLine post={post} />
      </View>
    </View>
  )
}

function PlainPost({ post }: ByLineProps) {
  return (
    <View style={looks.plainPost}>
      <Text style={looks.plainTitle}>{post.title}</Text>
      <ByLine post={post} />
    </View>
  )
}

function Masthead({ isDark, screen }: MastheadProps) {
  const chosenLook = pickMastheadLook(isDark)

  function showMenuLabel(label: string) {
    return (
      <Text key={label} style={[looks.navLink, chosenLook.label]}>
        {label}
      </Text>
    )
  }

  const secondaryVariant: 'ghost' | 'outline' = isDark ? 'outline' : 'ghost'
  const primaryVariant: 'outline' | 'primary' = isDark ? 'outline' : 'primary'

  return (
    <View style={[looks.masthead, chosenLook.plate]}>
      <Text style={[looks.wordmark, chosenLook.label]}>
        {screen.productName}
      </Text>

      <View style={looks.navRow}>{screen.menuLabels.map(showMenuLabel)}</View>

      <View style={looks.navActions}>
        <Button
          label={screen.secondaryAction}
          entrance="none"
          size="small"
          variant={secondaryVariant}
        />
        <Button
          label={screen.primaryAction}
          entrance="none"
          size="small"
          variant={primaryVariant}
        />
      </View>
    </View>
  )
}

function Intro({ align, screen, tone }: IntroProps) {
  const isDark = tone == 'dark'
  const titleLook = isDark ? looks.heroTitleDark : looks.heroTitle
  const captionLook = isDark ? looks.heroCaptionDark : looks.heroCaption
  const introLook = isDark ? looks.heroIntroDark : looks.heroIntro

  return (
    <View style={pickIntroLook(align, tone)}>
      <Text style={captionLook}>{screen.heroCaption}</Text>
      <Text style={titleLook}>{screen.heroTitle}</Text>
      <Text style={introLook}>{screen.heroIntro}</Text>
      <Button
        label={screen.heroAction}
        entrance="none"
        variant={isDark ? 'outline' : 'link'}
      />
    </View>
  )
}

function Feed({ flow, screen, showSearch }: FeedProps) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [typedQuery, setTypedQuery] = useState('')
  const visiblePosts = selectBlogPosts(screen.posts, activeCategory, typedQuery)

  function handleCategoryPick(nextCategory: string) {
    setActiveCategory(nextCategory)
  }

  function handleQueryType(nextQuery: string) {
    setTypedQuery(nextQuery)
  }

  function showPost(post: MarketingBlogPost) {
    if (flow == 'grid') {
      return <PostCard key={post.id} compact={false} post={post} />
    }

    if (flow == 'compact') {
      return <PostCard key={post.id} compact post={post} />
    }

    if (flow == 'rows') {
      return <PostRow key={post.id} post={post} />
    }

    return <PlainPost key={post.id} post={post} />
  }

  const filterLine =
    activeCategory == null
      ? null
      : `${screen.filterConfirmation} ${activeCategory}`

  return (
    <View style={looks.feed}>
      <CategoryBar
        activeCategory={activeCategory}
        allLabel={screen.allCategoryLabel}
        categories={screen.categories}
        onPick={handleCategoryPick}
      />

      {showSearch && (
        <TextField
          label={screen.searchLabel}
          placeholder={screen.searchPlaceholder}
          typedText={typedQuery}
          entrance="none"
          onType={handleQueryType}
        />
      )}

      <ConfirmationLine line={filterLine} />

      {visiblePosts.length == 0 ? (
        <Text style={looks.noResults}>{screen.noResults}</Text>
      ) : flow == 'rows' || flow == 'list' ? (
        visiblePosts.map(showPost)
      ) : (
        <View style={flow == 'grid' ? looks.grid : looks.compactGrid}>
          {visiblePosts.map(showPost)}
        </View>
      )}
    </View>
  )
}

function Sidebar({ isRail, screen }: SidebarProps) {
  function showLine(line: string) {
    return (
      <Text key={line} style={looks.sidebarLine}>
        {line}
      </Text>
    )
  }

  return (
    <View style={isRail == true ? looks.sidebarRail : looks.sidebar}>
      <Text style={looks.sidebarTitle}>{screen.sidebarTitle}</Text>
      {screen.sidebarLines.map(showLine)}
    </View>
  )
}

function Newsletter({ isPanel, screen }: NewsletterProps) {
  const [typedEmail, setTypedEmail] = useState('')
  const [confirmationLine, setConfirmationLine] = useState<string | null>(null)

  function handleEmailType(nextEmail: string) {
    setTypedEmail(nextEmail)
  }

  function handleJoinPress() {
    setConfirmationLine(screen.newsletterConfirmation)
  }

  return (
    <View style={isPanel ? looks.newsletterPanel : looks.newsletter}>
      <Text style={looks.newsletterTitle}>{screen.newsletterTitle}</Text>
      <Text style={looks.newsletterDescription}>
        {screen.newsletterDescription}
      </Text>

      <TextField
        label={screen.newsletterEmailLabel}
        placeholder={screen.newsletterPlaceholder}
        typedText={typedEmail}
        entrance="none"
        onType={handleEmailType}
      />

      <Button
        label={screen.newsletterAction}
        entrance="none"
        onPress={handleJoinPress}
      />

      <ConfirmationLine line={confirmationLine} />
    </View>
  )
}

function Footer({ isDark, screen }: FooterProps) {
  function showFooterLink(link: string) {
    return (
      <Text key={link} style={isDark ? looks.footerLinkDark : looks.footerLink}>
        {link}
      </Text>
    )
  }

  return (
    <View style={isDark ? looks.footerDark : looks.footer}>
      <Text style={isDark ? looks.wordmarkDark : looks.wordmark}>
        {screen.productName}
      </Text>
      <Text style={isDark ? looks.footerNoteDark : looks.footerNote}>
        {screen.footerNote}
      </Text>
      <View style={looks.footerLinks}>
        {screen.footerLinks.map(showFooterLink)}
      </View>
    </View>
  )
}

function ArchiveGroupView({ group }: ArchiveGroupProps) {
  function showEntry(entry: string) {
    return (
      <Text key={entry} style={looks.archiveEntry}>
        {entry}
      </Text>
    )
  }

  return (
    <View style={looks.archiveGroup}>
      <Text style={looks.archiveLabel}>{group.label}</Text>
      {group.entries.map(showEntry)}
    </View>
  )
}

function ArchivePage({ screen }: ScreenProps) {
  const [confirmationLine, setConfirmationLine] = useState<string | null>(null)

  function handleLoadMorePress() {
    setConfirmationLine(screen.loadMoreConfirmation)
  }

  function showGroup(group: MarketingBlogArchiveGroup) {
    return <ArchiveGroupView key={group.id} group={group} />
  }

  function showTag(tag: string) {
    return (
      <Badge key={tag} entrance="none" variant="outline">
        {tag}
      </Badge>
    )
  }

  return (
    <View style={looks.page}>
      <Masthead isDark={false} screen={screen} />

      <View style={looks.pageBodyNarrow}>
        <Intro align="center" screen={screen} tone="light" />

        <View style={looks.archiveGroups}>
          {screen.archiveGroups.map(showGroup)}
        </View>

        <View style={looks.tagRow}>{screen.categories.map(showTag)}</View>

        <Button
          label={screen.loadMoreLabel}
          entrance="none"
          onPress={handleLoadMorePress}
          variant="outline"
        />

        <ConfirmationLine line={confirmationLine} />
      </View>

      <Footer isDark={false} screen={screen} />
    </View>
  )
}

function StandardGridPage({ screen }: ScreenProps) {
  return (
    <View style={looks.page}>
      <Masthead isDark={false} screen={screen} />

      <View style={looks.pageBody}>
        <Intro align="left" screen={screen} tone="light" />
        <Feed flow="grid" screen={screen} showSearch />
      </View>

      <Newsletter isPanel={false} screen={screen} />
      <Footer isDark={false} screen={screen} />
    </View>
  )
}

function FeaturedHeroPage({ screen }: ScreenProps) {
  const featured = pickFeaturePost(screen.posts)

  return (
    <View style={looks.page}>
      <Masthead isDark={false} screen={screen} />

      <View style={looks.pageBody}>
        <View style={looks.featureSplit}>
          <Cover
            label={featured?.coverLabel ?? screen.heroCaption}
            style={looks.featureCover}
            tone="accent"
          />

          <View style={looks.featureBody}>
            <Text style={looks.featureTitle}>
              {featured?.title ?? screen.heroTitle}
            </Text>
            <Text style={looks.postExcerpt}>
              {featured?.excerpt ?? screen.heroIntro}
            </Text>
            {featured != null && <ByLine post={featured} />}
          </View>
        </View>

        <Text style={looks.sectionTitle}>{screen.recentTitle}</Text>
        <Feed flow="rows" screen={screen} showSearch={false} />
      </View>

      <Footer isDark={false} screen={screen} />
    </View>
  )
}

function SidebarListPage({ screen }: ScreenProps) {
  return (
    <View style={looks.page}>
      <Masthead isDark={false} screen={screen} />

      <View style={looks.pageBody}>
        <Intro align="left" screen={screen} tone="light" />

        <View style={looks.sideSplit}>
          <View style={looks.sideMain}>
            <Text style={looks.sectionTitle}>{screen.postListTitle}</Text>
            <Feed flow="rows" screen={screen} showSearch />
          </View>

          <Sidebar screen={screen} />
        </View>
      </View>

      <Footer isDark={false} screen={screen} />
    </View>
  )
}

function MagazinePage({ screen }: ScreenProps) {
  return (
    <View style={looks.page}>
      <Masthead isDark={false} screen={screen} />

      <View style={looks.pageBody}>
        <Intro align="center" screen={screen} tone="light" />
        <Cover label={screen.heroCaption} tone="dark" />

        <Text style={looks.sectionTitle}>{screen.postListTitle}</Text>
        <Feed flow="grid" screen={screen} showSearch={false} />
      </View>

      <Footer isDark={false} screen={screen} />
    </View>
  )
}

function MinimalPage({ screen }: ScreenProps) {
  return (
    <View style={looks.page}>
      <Masthead isDark={false} screen={screen} />

      <View style={looks.pageBodyNarrow}>
        <Intro align="center" screen={screen} tone="light" />
        <Feed flow="list" screen={screen} showSearch={false} />
      </View>

      <Footer isDark={false} screen={screen} />
    </View>
  )
}

function CategoryTabsPage({ screen }: ScreenProps) {
  return (
    <View style={looks.page}>
      <Masthead isDark={false} screen={screen} />

      <View style={looks.pageBody}>
        <Intro align="left" screen={screen} tone="light" />
        <Feed flow="compact" screen={screen} showSearch={false} />
      </View>

      <Footer isDark={false} screen={screen} />
    </View>
  )
}

function DarkBrandPage({ screen }: ScreenProps) {
  return (
    <View style={looks.page}>
      <Masthead isDark screen={screen} />

      <View style={looks.darkBand}>
        <Intro align="left" screen={screen} tone="dark" />
      </View>

      <View style={looks.pageBody}>
        <Text style={looks.sectionTitle}>{screen.postListTitle}</Text>
        <Feed flow="compact" screen={screen} showSearch={false} />
      </View>

      <Footer isDark screen={screen} />
    </View>
  )
}

function EditorialPage({ screen }: ScreenProps) {
  return (
    <View style={looks.page}>
      <Masthead isDark={false} screen={screen} />

      <View style={looks.pageBody}>
        <View style={looks.sideSplit}>
          <Sidebar isRail screen={screen} />

          <View style={looks.sideMain}>
            <Intro align="left" screen={screen} tone="light" />
            <Feed flow="rows" screen={screen} showSearch={false} />
          </View>
        </View>
      </View>

      <Footer isDark={false} screen={screen} />
    </View>
  )
}

function NewsletterSplitPage({ screen }: ScreenProps) {
  return (
    <View style={looks.page}>
      <Masthead isDark={false} screen={screen} />

      <View style={looks.pageBody}>
        <View style={looks.newsSplit}>
          <Intro align="left" screen={screen} tone="light" />
          <Newsletter isPanel screen={screen} />
        </View>

        <Text style={looks.sectionTitle}>{screen.recentTitle}</Text>
        <Feed flow="rows" screen={screen} showSearch={false} />
      </View>

      <Footer isDark={false} screen={screen} />
    </View>
  )
}

export function MarketingBlogListing(
  screen: MarketingBlogListingProps,
): ReactElement {
  const entrance = screen.entrance ?? 'rise'

  return (
    <Entrance preset={entrance} style={looks.screen}>
      {pickPage(screen)}
    </Entrance>
  )
}

const pageMaxWidth = 960
const narrowMaxWidth = 640
const cardBasis = 200
const compactBasis = 160
const coverHeight = 120
const sideMainShare = 2
const sideRailShare = 1
const borderWidth = 1

const looks = StyleSheet.create({
  screen: {
    alignSelf: 'stretch',
    width: '100%',
    maxWidth: pageMaxWidth,
    backgroundColor: theme.background,
  },
  page: {
    width: '100%',
    gap: theme.dialogGap,
  },
  pageBody: {
    width: '100%',
    gap: theme.dialogGap,
    padding: theme.dialogPadding,
  },
  pageBodyNarrow: {
    width: '100%',
    maxWidth: narrowMaxWidth,
    alignSelf: 'center',
    gap: theme.dialogGap,
    padding: theme.dialogPadding,
  },
  masthead: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: theme.actionGap,
    paddingHorizontal: theme.dialogPadding,
    paddingVertical: theme.buttonPaddingSmall,
  },
  mastheadLight: {
    backgroundColor: theme.card,
    borderBottomWidth: borderWidth,
    borderColor: theme.border,
  },
  mastheadDark: {
    backgroundColor: theme.primary,
  },
  lightLabel: {
    color: theme.foreground,
  },
  darkLabel: {
    color: theme.primaryForeground,
  },
  wordmark: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '700',
  },
  wordmarkDark: {
    color: theme.primaryForeground,
    fontSize: theme.titleSize,
    fontWeight: '700',
  },
  navRow: {
    flexGrow: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.buttonPaddingSmall,
  },
  navLink: {
    fontSize: theme.labelSize,
  },
  navActions: {
    flexDirection: 'row',
    gap: theme.actionGap,
  },
  intro: {
    width: '100%',
    gap: theme.captionGap,
  },
  introLeft: {
    alignItems: 'flex-start',
  },
  introCenter: {
    alignItems: 'center',
  },
  introLight: {
    paddingVertical: theme.dialogPadding,
  },
  introDark: {
    paddingVertical: theme.dialogPadding,
  },
  heroCaption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  heroCaptionDark: {
    color: theme.primaryForeground,
    fontSize: theme.labelSize,
  },
  heroTitle: {
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontWeight: '600',
  },
  heroTitleDark: {
    color: theme.primaryForeground,
    fontSize: theme.pageTitleSize,
    fontWeight: '600',
  },
  heroIntro: {
    color: theme.mutedForeground,
    fontSize: theme.bodySize,
  },
  heroIntroDark: {
    color: theme.primaryForeground,
    fontSize: theme.bodySize,
  },
  darkBand: {
    width: '100%',
    paddingHorizontal: theme.dialogPadding,
    backgroundColor: theme.primary,
  },
  sectionTitle: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  feed: {
    width: '100%',
    gap: theme.dialogGap,
  },
  categoryRow: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.actionGap,
  },
  confirmation: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  noResults: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  grid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.dialogGap,
  },
  compactGrid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.actionGap,
  },
  card: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: cardBasis,
    gap: theme.actionGap,
    padding: theme.actionGap,
    borderWidth: borderWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.card,
  },
  cardCompact: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: compactBasis,
    gap: theme.actionGap,
    padding: theme.actionGap,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.secondary,
  },
  cardBody: {
    gap: theme.actionGap,
  },
  cover: {
    width: '100%',
    height: coverHeight,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.actionGap,
    borderRadius: theme.radiusMedium,
  },
  coverLight: {
    backgroundColor: theme.secondary,
    borderWidth: borderWidth,
    borderColor: theme.border,
  },
  coverAccent: {
    backgroundColor: theme.accent,
  },
  coverDark: {
    backgroundColor: theme.primary,
  },
  coverLightLabel: {
    color: theme.secondaryForeground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  coverAccentLabel: {
    color: theme.secondaryForeground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  coverDarkLabel: {
    color: theme.primaryForeground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  postTitle: {
    color: theme.foreground,
    fontSize: theme.bodySize,
    fontWeight: '600',
  },
  postExcerpt: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  byLine: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.actionGap,
  },
  author: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  meta: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  row: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.dialogGap,
    paddingVertical: theme.actionGap,
    borderBottomWidth: borderWidth,
    borderColor: theme.border,
  },
  rowBody: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    gap: theme.captionGap,
  },
  rowCategory: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  rowTitle: {
    color: theme.foreground,
    fontSize: theme.bodySize,
    fontWeight: '600',
  },
  plainPost: {
    width: '100%',
    gap: theme.captionGap,
    paddingVertical: theme.buttonPaddingSmall,
    borderBottomWidth: borderWidth,
    borderColor: theme.border,
  },
  plainTitle: {
    color: theme.foreground,
    fontSize: theme.bodySize,
    fontWeight: '500',
  },
  featureSplit: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: theme.dialogGap,
  },
  featureCover: {
    flexGrow: sideRailShare,
    flexShrink: sideRailShare,
    flexBasis: 0,
    minHeight: coverHeight * 2,
  },
  featureBody: {
    flexGrow: sideMainShare,
    flexShrink: sideMainShare,
    flexBasis: 0,
    justifyContent: 'center',
    gap: theme.actionGap,
  },
  featureTitle: {
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontWeight: '600',
  },
  sideSplit: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.dialogGap,
  },
  sideMain: {
    flexGrow: sideMainShare,
    flexShrink: sideMainShare,
    flexBasis: 0,
    gap: theme.dialogGap,
  },
  sidebar: {
    flexGrow: sideRailShare,
    flexShrink: sideRailShare,
    flexBasis: 0,
    gap: theme.captionGap,
    padding: theme.buttonPaddingLarge,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.secondary,
  },
  sidebarRail: {
    flexGrow: sideRailShare,
    flexShrink: sideRailShare,
    flexBasis: 0,
    gap: theme.captionGap,
  },
  sidebarTitle: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  sidebarLine: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  newsletter: {
    width: '100%',
    maxWidth: narrowMaxWidth,
    alignSelf: 'center',
    gap: theme.actionGap,
    padding: theme.dialogPadding,
    borderWidth: borderWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.card,
  },
  newsletterPanel: {
    flexGrow: sideRailShare,
    flexShrink: sideRailShare,
    flexBasis: 0,
    gap: theme.actionGap,
    padding: theme.dialogPadding,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.secondary,
  },
  newsletterTitle: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  newsletterDescription: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  newsSplit: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.dialogGap,
  },
  footer: {
    width: '100%',
    gap: theme.captionGap,
    padding: theme.dialogPadding,
    borderTopWidth: borderWidth,
    borderColor: theme.border,
    backgroundColor: theme.card,
  },
  footerDark: {
    width: '100%',
    gap: theme.captionGap,
    padding: theme.dialogPadding,
    backgroundColor: theme.primary,
  },
  footerNote: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  footerNoteDark: {
    color: theme.primaryForeground,
    fontSize: theme.labelSize,
  },
  footerLinks: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.buttonPaddingSmall,
  },
  footerLink: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  footerLinkDark: {
    color: theme.primaryForeground,
    fontSize: theme.labelSize,
  },
  archiveGroups: {
    width: '100%',
    gap: theme.dialogGap,
  },
  archiveGroup: {
    width: '100%',
    gap: theme.captionGap,
    paddingBottom: theme.buttonPaddingSmall,
    borderBottomWidth: borderWidth,
    borderColor: theme.border,
  },
  archiveLabel: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  archiveEntry: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  tagRow: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.actionGap,
  },
})

function pickCoverLook(tone: CoverTone) {
  if (tone == 'dark') {
    return {
      plate: looks.coverDark,
      label: looks.coverDarkLabel,
    }
  }

  if (tone == 'accent') {
    return {
      plate: looks.coverAccent,
      label: looks.coverAccentLabel,
    }
  }

  return {
    plate: looks.coverLight,
    label: looks.coverLightLabel,
  }
}

function pickMastheadLook(isDark: boolean) {
  if (isDark) {
    return {
      plate: looks.mastheadDark,
      label: looks.darkLabel,
    }
  }

  return {
    plate: looks.mastheadLight,
    label: looks.lightLabel,
  }
}

function pickIntroLook(align: IntroAlign, tone: IntroTone) {
  const alignLook = align == 'center' ? looks.introCenter : looks.introLeft
  const toneLook = tone == 'dark' ? looks.introDark : looks.introLight

  return [looks.intro, alignLook, toneLook]
}

function pickPage(screen: MarketingBlogListingProps): ReactElement {
  switch (screen.layout) {
    case 'standardGrid':
      return <StandardGridPage screen={screen} />

    case 'featuredHero':
      return <FeaturedHeroPage screen={screen} />

    case 'sidebarList':
      return <SidebarListPage screen={screen} />

    case 'magazine':
      return <MagazinePage screen={screen} />

    case 'minimal':
      return <MinimalPage screen={screen} />

    case 'categoryTabs':
      return <CategoryTabsPage screen={screen} />

    case 'darkBrand':
      return <DarkBrandPage screen={screen} />

    case 'editorial':
      return <EditorialPage screen={screen} />

    case 'newsletterSplit':
      return <NewsletterSplitPage screen={screen} />

    case 'archive':
      return <ArchivePage screen={screen} />
  }
}

export function selectBlogPosts(
  posts: readonly MarketingBlogPost[],
  category: string | null,
  query: string,
): readonly MarketingBlogPost[] {
  const normalizedQuery = query.trim().toLowerCase()

  function matchesView(post: MarketingBlogPost) {
    const matchesCategory = category == null || post.category == category
    const searchableText =
      `${post.title} ${post.excerpt} ${post.author}`.toLowerCase()
    const matchesQuery =
      normalizedQuery.length == 0 || searchableText.includes(normalizedQuery)

    return matchesCategory && matchesQuery
  }

  return posts.filter(matchesView)
}

export function pickFeaturePost(
  posts: readonly MarketingBlogPost[],
): MarketingBlogPost | null {
  const flaggedPost = posts.find(function isFlagged(post) {
    return post.isFeatured == true
  })

  if (flaggedPost != null) {
    return flaggedPost
  }

  return posts[0] ?? null
}
