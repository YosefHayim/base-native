import { type ReactElement, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { Avatar, AvatarFallback } from './avatar'
import { Badge } from './badge'
import { Button } from './button'
import { Card, CardContent } from './card'
import { Entrance, type EntrancePreset } from './entrance'
import { HeaderNavigation } from './header-navigation'
import { Separator } from './separator'
import { Tag } from './tag'
import { TextField } from './text-field'
import { theme } from './theme'

export type BlogPostLayout =
  | 'branded'
  | 'cardCover'
  | 'centered'
  | 'heroSplit'
  | 'leftAligned'
  | 'longForm'
  | 'minimal'
  | 'quoteLead'
  | 'sidebar'
  | 'wideCover'

type BlogPostCover = 'band' | 'card' | 'hero' | 'inset' | 'none' | 'split'
type BlogPostTone = 'brand' | 'default'

export interface BlogPostShape {
  cover: BlogPostCover
  column: 'narrow' | 'wide'
  quote: boolean
  rail: boolean
  tone: BlogPostTone
}

export interface BlogPostLink {
  name: string
  sublinks: readonly string[]
}

export interface BlogPostSection {
  id: string
  heading: string
  paragraphs: readonly string[]
}

export interface BlogPostRelated {
  id: string
  category: string
  minutes: string
  title: string
}

export interface BlogPostWords {
  aboutLink: string
  authorBio: string
  authorCardTitle: string
  authorInitials: string
  authorName: string
  authorRole: string
  backLabel: string
  body: readonly BlogPostSection[]
  bylinePrefix: string
  category: string
  closeMenu: string
  copyright: string
  coverCaption: string
  coverLabel: string
  currentCaption: string
  deskLink: string
  footerNote: string
  footerLinks: readonly string[]
  guidesLink: string
  headline: string
  headerPrimary: string
  headerSecondary: string
  listItems: readonly string[]
  listTitle: string
  menuLabel: string
  productName: string
  publishedDate: string
  publishedPrefix: string
  quoteAttribution: string
  quoteText: string
  readPostLabel: string
  readingTime: string
  relatedLead: string
  relatedPosts: readonly BlogPostRelated[]
  relatedTitle: string
  shareLabel: string
  standfirst: string
  storiesLink: string
  subscribeAction: string
  subscribeConfirmation: string
  subscribeFieldLabel: string
  subscribeLead: string
  subscribePlaceholder: string
  subscribeTitle: string
  tags: readonly string[]
}

export interface MarketingBlogPostProps {
  layout: BlogPostLayout
  words: BlogPostWords
  entrance?: EntrancePreset
}

interface WordsProps {
  words: BlogPostWords
}

interface BylineProps {
  isCompact: boolean
  words: BlogPostWords
}

interface CoverProps {
  caption: string
  cover: BlogPostCover
  label: string
  tone: BlogPostTone
}

interface IntroProps {
  align: 'center' | 'left'
  isSplit: boolean
  words: BlogPostWords
}

interface SubscribeProps {
  tone: BlogPostTone
  words: BlogPostWords
}

interface ConfirmationProps {
  line: string | null
}

interface RelatedCardProps {
  post: BlogPostRelated
  readLabel: string
}

interface RelatedListProps {
  posts: readonly BlogPostRelated[]
  readLabel: string
}

function BlogPostHeader({ words }: WordsProps) {
  const links: readonly BlogPostLink[] = [
    { name: words.deskLink, sublinks: NO_SUBLINKS },
    { name: words.storiesLink, sublinks: NO_SUBLINKS },
    { name: words.guidesLink, sublinks: NO_SUBLINKS },
    { name: words.aboutLink, sublinks: NO_SUBLINKS },
  ]

  return (
    <HeaderNavigation
      closeMenuLabel={words.closeMenu}
      currentCaption={words.currentCaption}
      entrance="none"
      links={links}
      menuLabel={words.menuLabel}
      primaryAction={words.headerPrimary}
      productName={words.productName}
      secondaryAction={words.headerSecondary}
      tier="simple"
    />
  )
}

function BlogPostByline({ isCompact, words }: BylineProps) {
  return (
    <View style={[looks.byline, isCompact && looks.bylineCompact]}>
      <Avatar entrance="none" size="sm">
        <AvatarFallback>{words.authorInitials}</AvatarFallback>
      </Avatar>

      <View style={looks.bylineCopy}>
        <Text style={looks.bylineName}>
          {words.bylinePrefix} {words.authorName}
        </Text>
        <Text style={looks.bylineMeta}>{words.authorRole}</Text>
      </View>

      <Text style={looks.bylineMeta}>
        {words.publishedPrefix} {words.publishedDate}
      </Text>
      <Text style={looks.bylineMeta}>{words.readingTime}</Text>
    </View>
  )
}

function BlogPostCategory({ words }: WordsProps) {
  return (
    <Badge entrance="none" variant="secondary">
      {words.category}
    </Badge>
  )
}

function BlogPostCover({ caption, cover, label, tone }: CoverProps) {
  const isHidden = cover == 'none'

  if (isHidden) {
    return null
  }

  const isBand = cover == 'band'
  const isBrand = tone == 'brand'

  return (
    <View style={[looks.coverBlock, isBand && looks.coverBand]}>
      <View
        accessibilityLabel={label}
        style={[
          looks.coverPlate,
          pickCoverLook(cover),
          isBrand && looks.coverPlateBrand,
        ]}
      >
        <Text style={[looks.coverLabel, isBrand && looks.coverLabelBrand]}>
          {label}
        </Text>
      </View>

      <Text style={looks.coverCaption}>{caption}</Text>
    </View>
  )
}

function BlogPostIntro({ align, isSplit, words }: IntroProps) {
  const isCentered = align == 'center'

  return (
    <View
      style={[
        looks.intro,
        isCentered && looks.introCenter,
        isSplit && looks.introSplit,
      ]}
    >
      <BlogPostCategory words={words} />

      <Text accessibilityRole="header" style={looks.headline}>
        {words.headline}
      </Text>

      <Text style={looks.standfirst}>{words.standfirst}</Text>

      <BlogPostByline isCompact={isSplit} words={words} />
    </View>
  )
}

function BlogPostQuote({ words }: WordsProps) {
  return (
    <View style={looks.quote}>
      <Text style={looks.quoteText}>{words.quoteText}</Text>
      <Text style={looks.quoteAttribution}>{words.quoteAttribution}</Text>
    </View>
  )
}

function showParagraph(paragraph: string) {
  return (
    <Text key={paragraph} style={looks.paragraph}>
      {paragraph}
    </Text>
  )
}

function showSection(section: BlogPostSection) {
  return (
    <View key={section.id} style={looks.section}>
      <Text accessibilityRole="header" style={looks.sectionTitle}>
        {section.heading}
      </Text>
      {section.paragraphs.map(showParagraph)}
    </View>
  )
}

function showListItem(item: string) {
  return (
    <View key={item} style={looks.listRow}>
      <View style={looks.listDot} />
      <Text style={looks.listText}>{item}</Text>
    </View>
  )
}

function BlogPostBody({ words }: WordsProps) {
  return (
    <View style={looks.body}>
      {words.body.map(showSection)}

      <Separator entrance="none" />

      <Text accessibilityRole="header" style={looks.listTitle}>
        {words.listTitle}
      </Text>

      <View style={looks.list}>{words.listItems.map(showListItem)}</View>
    </View>
  )
}

function showTag(tag: string) {
  return <Tag entrance="none" key={tag} label={tag} />
}

function BlogPostTags({ words }: WordsProps) {
  return (
    <View style={looks.tagRow}>
      <Text style={looks.tagLabel}>{words.shareLabel}</Text>
      <View style={looks.tagList}>{words.tags.map(showTag)}</View>
    </View>
  )
}

function BlogPostAuthorCard({ words }: WordsProps) {
  return (
    <Card entrance="none" style={looks.panel}>
      <CardContent>
        <View style={looks.authorRow}>
          <Avatar entrance="none" size="sm">
            <AvatarFallback>{words.authorInitials}</AvatarFallback>
          </Avatar>

          <View style={looks.bylineCopy}>
            <Text accessibilityRole="header" style={looks.panelTitle}>
              {words.authorCardTitle}
            </Text>
            <Text style={looks.bylineName}>{words.authorName}</Text>
            <Text style={looks.bylineMeta}>{words.authorRole}</Text>
          </View>
        </View>

        <Text style={looks.paragraph}>{words.authorBio}</Text>
      </CardContent>
    </Card>
  )
}

function BlogPostRail({ words }: WordsProps) {
  return (
    <View style={looks.rail}>
      <BlogPostAuthorCard words={words} />
    </View>
  )
}

function SubscribeConfirmation({ line }: ConfirmationProps) {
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

function BlogPostSubscribe({ tone, words }: SubscribeProps) {
  const [typedEmail, setTypedEmail] = useState('')
  const [confirmationLine, setConfirmationLine] = useState<string | null>(null)
  const isBrand = tone == 'brand'

  function handleType(nextEmail: string) {
    setTypedEmail(nextEmail)
  }

  function handleSubscribePress() {
    setConfirmationLine(words.subscribeConfirmation)
  }

  return (
    <View style={[looks.subscribe, isBrand && looks.subscribeBrand]}>
      <View style={looks.subscribeCopy}>
        <Text
          accessibilityRole="header"
          style={[looks.subscribeTitle, isBrand && looks.subscribeTitleBrand]}
        >
          {words.subscribeTitle}
        </Text>
        <Text
          style={[looks.subscribeLead, isBrand && looks.subscribeLeadBrand]}
        >
          {words.subscribeLead}
        </Text>
      </View>

      <View style={looks.subscribeForm}>
        <TextField
          entrance="none"
          fieldKind="email"
          label={words.subscribeFieldLabel}
          onType={handleType}
          placeholder={words.subscribePlaceholder}
          typedText={typedEmail}
        />

        <Button
          entrance="none"
          label={words.subscribeAction}
          onPress={handleSubscribePress}
          size="small"
        />

        <SubscribeConfirmation line={confirmationLine} />
      </View>
    </View>
  )
}

function RelatedCard({ post, readLabel }: RelatedCardProps) {
  return (
    <Card entrance="none" style={looks.relatedCard}>
      <CardContent>
        <Text style={looks.relatedCategory}>{post.category}</Text>
        <Text accessibilityRole="header" style={looks.relatedPostTitle}>
          {post.title}
        </Text>
        <Text style={looks.bylineMeta}>{post.minutes}</Text>
        <Button entrance="none" label={readLabel} size="small" variant="link" />
      </CardContent>
    </Card>
  )
}

function BlogPostRelatedList({ posts, readLabel }: RelatedListProps) {
  function showRelated(post: BlogPostRelated) {
    return <RelatedCard key={post.id} post={post} readLabel={readLabel} />
  }

  return <View style={looks.relatedGrid}>{posts.map(showRelated)}</View>
}

function BlogPostRelated({ words }: WordsProps) {
  return (
    <View style={looks.related}>
      <Text accessibilityRole="header" style={looks.relatedHeading}>
        {words.relatedTitle}
      </Text>
      <Text style={looks.relatedLead}>{words.relatedLead}</Text>

      <BlogPostRelatedList
        posts={words.relatedPosts}
        readLabel={words.readPostLabel}
      />
    </View>
  )
}

function showFooterLink(link: string) {
  return <Text key={link}>{link}</Text>
}

function BlogPostFooter({ words }: WordsProps) {
  return (
    <View style={looks.footer}>
      <Text style={looks.footerNote}>{words.footerNote}</Text>
      <View style={looks.footerLinks}>
        {words.footerLinks.map(showFooterLink)}
      </View>
      <Text style={looks.copyright}>{words.copyright}</Text>
    </View>
  )
}

export function MarketingBlogPost({
  layout,
  words,
  entrance = 'rise',
}: MarketingBlogPostProps): ReactElement {
  const shape = pickBlogPostShape(layout)
  const isSplit = shape.cover == 'split'
  const isBand = shape.cover == 'band'
  const isCentered = layout == 'centered' || isBand
  const isHeroLeading = isSplit || isBand

  const cover = (
    <BlogPostCover
      caption={words.coverCaption}
      cover={shape.cover}
      label={words.coverLabel}
      tone={shape.tone}
    />
  )

  return (
    <Entrance preset={entrance} style={looks.page}>
      <BlogPostHeader words={words} />

      <View style={looks.backRow}>
        <Button
          entrance="none"
          label={words.backLabel}
          size="small"
          variant="link"
        />
      </View>

      {isSplit && (
        <View style={looks.heroSplit}>
          <BlogPostIntro align="left" isSplit words={words} />
          {cover}
        </View>
      )}

      {isBand && cover}

      <View style={looks.reading}>
        <View
          style={[
            looks.column,
            shape.column == 'wide' && looks.columnWide,
            isCentered && looks.columnCenter,
          ]}
        >
          {isHeroLeading == false && (
            <BlogPostIntro
              align={isCentered ? 'center' : 'left'}
              isSplit={false}
              words={words}
            />
          )}

          {isHeroLeading == false && cover}

          {shape.quote && <BlogPostQuote words={words} />}

          <BlogPostBody words={words} />

          <BlogPostTags words={words} />
        </View>

        {shape.rail && <BlogPostRail words={words} />}
      </View>

      <View style={looks.afterReading}>
        <BlogPostSubscribe tone={shape.tone} words={words} />
        <BlogPostRelated words={words} />
      </View>

      <BlogPostFooter words={words} />
    </Entrance>
  )
}

const CIRCLE_DIVISOR = 2
const HEADLINE_LINE_HEIGHT = 52
const HEADLINE_SIZE = 40
const BAND_COVER_HEIGHT = 200
const COVER_HEIGHT = 180
const HERO_COVER_HEIGHT = 260
const INSET_COVER_HEIGHT = 140
const SPLIT_COVER_HEIGHT = 240
const LIST_DOT = 6
const LIST_DOT_OFFSET = 7
const NARROW_READING = 640
const PARAGRAPH_LINE_HEIGHT = 26
const PLATE_BORDER = 1
const QUOTE_LINE_HEIGHT = 36
const QUOTE_RULE = 3
const RAIL_BASIS = 280
const RAIL_MIN_WIDTH = 240
const RAIL_WIDTH = 300
const READING_BASIS = 380
const RELATED_BASIS = 220
const RELATED_WIDTH = 280
const STANDFIRST_LINE_HEIGHT = 36
const WIDE_READING = 900

const NO_SUBLINKS: readonly string[] = []

const looks = StyleSheet.create({
  page: {
    width: '100%',
    alignSelf: 'stretch',
    gap: theme.dialogGap,
    backgroundColor: theme.background,
  },
  backRow: {
    paddingHorizontal: theme.dialogPadding,
  },
  reading: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: theme.dialogPadding,
    paddingHorizontal: theme.dialogPadding,
  },
  column: {
    flexGrow: 1,
    flexBasis: READING_BASIS,
    maxWidth: NARROW_READING,
    gap: theme.dialogGap,
  },
  columnWide: {
    maxWidth: WIDE_READING,
  },
  columnCenter: {
    alignSelf: 'center',
    alignItems: 'center',
  },
  heroSplit: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.dialogPadding,
    paddingHorizontal: theme.dialogPadding,
  },
  intro: {
    width: '100%',
    gap: theme.actionGap,
  },
  introCenter: {
    alignItems: 'center',
  },
  introSplit: {
    flexGrow: 1,
    flexBasis: READING_BASIS,
    maxWidth: NARROW_READING,
  },
  headline: {
    color: theme.foreground,
    fontSize: HEADLINE_SIZE,
    fontWeight: '700',
    lineHeight: HEADLINE_LINE_HEIGHT,
  },
  standfirst: {
    color: theme.mutedForeground,
    fontSize: theme.pageTitleSize,
    lineHeight: STANDFIRST_LINE_HEIGHT,
  },
  byline: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.actionGap,
  },
  bylineCompact: {
    alignItems: 'flex-start',
  },
  bylineCopy: {
    gap: theme.switchInset,
  },
  bylineName: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  bylineMeta: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  coverBlock: {
    width: '100%',
    gap: theme.captionGap,
  },
  coverBand: {
    paddingHorizontal: theme.dialogPadding,
  },
  coverPlate: {
    width: '100%',
    minHeight: COVER_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.secondary,
    borderWidth: PLATE_BORDER,
    borderColor: theme.border,
    padding: theme.dialogPadding,
  },
  coverPlateHero: {
    minHeight: HERO_COVER_HEIGHT,
  },
  coverPlateBand: {
    minHeight: BAND_COVER_HEIGHT,
    borderRadius: PLATE_BORDER,
  },
  coverPlateCard: {
    borderWidth: PLATE_BORDER,
    padding: theme.dialogPadding,
  },
  coverPlateInset: {
    minHeight: INSET_COVER_HEIGHT,
    alignItems: 'flex-start',
  },
  coverPlateSplit: {
    flexGrow: 1,
    flexBasis: READING_BASIS,
    minHeight: SPLIT_COVER_HEIGHT,
  },
  coverPlateBrand: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  coverLabel: {
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontWeight: '600',
    textAlign: 'center',
  },
  coverLabelBrand: {
    color: theme.primaryForeground,
  },
  coverCaption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  quote: {
    width: '100%',
    gap: theme.actionGap,
    borderStartWidth: QUOTE_RULE,
    borderStartColor: theme.primary,
    paddingStart: theme.dialogPadding,
  },
  quoteText: {
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontStyle: 'italic',
    lineHeight: QUOTE_LINE_HEIGHT,
  },
  quoteAttribution: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  body: {
    width: '100%',
    gap: theme.dialogGap,
  },
  section: {
    gap: theme.actionGap,
  },
  sectionTitle: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  paragraph: {
    color: theme.foreground,
    fontSize: theme.bodySize,
    lineHeight: PARAGRAPH_LINE_HEIGHT,
  },
  listTitle: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  list: {
    gap: theme.captionGap,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.actionGap,
  },
  listDot: {
    width: LIST_DOT,
    height: LIST_DOT,
    borderRadius: LIST_DOT / CIRCLE_DIVISOR,
    backgroundColor: theme.primary,
    marginTop: LIST_DOT_OFFSET,
  },
  listText: {
    flexShrink: 1,
    color: theme.foreground,
    fontSize: theme.bodySize,
    lineHeight: PARAGRAPH_LINE_HEIGHT,
  },
  tagRow: {
    width: '100%',
    gap: theme.captionGap,
  },
  tagLabel: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  tagList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.captionGap,
  },
  rail: {
    flexGrow: 0,
    flexBasis: RAIL_BASIS,
    maxWidth: RAIL_WIDTH,
    minWidth: RAIL_MIN_WIDTH,
  },
  panel: {
    width: '100%',
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.actionGap,
  },
  panelTitle: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  subscribe: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.dialogPadding,
    borderTopWidth: PLATE_BORDER,
    borderTopColor: theme.border,
    paddingHorizontal: theme.dialogPadding,
    paddingVertical: theme.dialogGap,
  },
  subscribeBrand: {
    backgroundColor: theme.secondary,
  },
  subscribeCopy: {
    flexGrow: 1,
    flexBasis: READING_BASIS,
    gap: theme.captionGap,
  },
  subscribeTitle: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  subscribeTitleBrand: {
    color: theme.foreground,
  },
  subscribeLead: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  subscribeLeadBrand: {
    color: theme.mutedForeground,
  },
  subscribeForm: {
    flexGrow: 1,
    flexBasis: READING_BASIS,
    gap: theme.actionGap,
  },
  confirmation: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  afterReading: {
    width: '100%',
    gap: theme.dialogGap,
  },
  related: {
    width: '100%',
    gap: theme.actionGap,
    paddingHorizontal: theme.dialogPadding,
  },
  relatedHeading: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  relatedLead: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  relatedGrid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.actionGap,
  },
  relatedCard: {
    flexGrow: 1,
    flexBasis: RELATED_BASIS,
    maxWidth: RELATED_WIDTH,
  },
  relatedCategory: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  relatedPostTitle: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  footer: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.actionGap,
    borderTopWidth: PLATE_BORDER,
    borderTopColor: theme.border,
    paddingHorizontal: theme.dialogPadding,
    paddingVertical: theme.dialogGap,
  },
  footerNote: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  footerLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.actionGap,
  },
  copyright: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})

export function pickBlogPostShape(layout: BlogPostLayout): BlogPostShape {
  switch (layout) {
    case 'centered':
      return {
        cover: 'hero',
        column: 'narrow',
        quote: false,
        rail: false,
        tone: 'default',
      }

    case 'leftAligned':
      return {
        cover: 'inset',
        column: 'narrow',
        quote: false,
        rail: false,
        tone: 'default',
      }

    case 'heroSplit':
      return {
        cover: 'split',
        column: 'narrow',
        quote: false,
        rail: false,
        tone: 'default',
      }

    case 'sidebar':
      return {
        cover: 'hero',
        column: 'narrow',
        quote: false,
        rail: true,
        tone: 'default',
      }

    case 'wideCover':
      return {
        cover: 'band',
        column: 'narrow',
        quote: false,
        rail: false,
        tone: 'default',
      }

    case 'cardCover':
      return {
        cover: 'card',
        column: 'narrow',
        quote: false,
        rail: false,
        tone: 'default',
      }

    case 'quoteLead':
      return {
        cover: 'inset',
        column: 'narrow',
        quote: true,
        rail: false,
        tone: 'default',
      }

    case 'minimal':
      return {
        cover: 'none',
        column: 'narrow',
        quote: false,
        rail: false,
        tone: 'default',
      }

    case 'branded':
      return {
        cover: 'hero',
        column: 'narrow',
        quote: false,
        rail: false,
        tone: 'brand',
      }

    case 'longForm':
      return {
        cover: 'hero',
        column: 'wide',
        quote: false,
        rail: false,
        tone: 'default',
      }
  }
}

function pickCoverLook(cover: BlogPostCover) {
  switch (cover) {
    case 'band':
      return looks.coverPlateBand

    case 'card':
      return looks.coverPlateCard

    case 'hero':
      return looks.coverPlateHero

    case 'inset':
      return looks.coverPlateInset

    case 'split':
      return looks.coverPlateSplit

    case 'none':
      return null
  }
}

export const BLOG_POST_LAYOUTS: readonly BlogPostLayout[] = [
  'centered',
  'leftAligned',
  'heroSplit',
  'sidebar',
  'wideCover',
  'cardCover',
  'quoteLead',
  'minimal',
  'branded',
  'longForm',
]
