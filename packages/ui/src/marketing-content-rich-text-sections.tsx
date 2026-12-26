import type { ReactElement } from 'react'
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
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

export type MarketingContentVariant =
  | 'largeImage01'
  | 'largeImage02'
  | 'largeImage03'
  | 'largeImage04'
  | 'splitImage01'
  | 'splitImage02'
  | 'splitImage03'
  | 'splitImage04'
  | 'alternative01'
  | 'alternative02'
  | 'alternative03'
  | 'simple'
  | 'additionalSplitImage01'
  | 'additionalSplitImage02'
  | 'additionalSplitImage03'
  | 'simple01'
  | 'simple02'
  | 'simple03'
  | 'simple04'
  | 'simple05'
  | 'richText01'
  | 'richText02'

export interface MarketingContentLink {
  id: string
  label: string
}

export interface MarketingTextBlock {
  id: string
  heading: string
  paragraphs: readonly string[]
}

export interface MarketingContentCopy {
  eyebrow: string
  title: string
  summary: string
  imageLabel: string
  imageCaption: string
  authorLabel: string
  publishedLabel: string
  readingTimeLabel: string
  noteLabel: string
  paragraphs: readonly string[]
  bullets: readonly string[]
  quoteText: string
  quoteSource: string
  primaryActionLabel: string
  secondaryActionLabel: string
  contentsTitle: string
  relatedTitle: string
  links: readonly MarketingContentLink[]
  blocks: readonly MarketingTextBlock[]
}

export interface MarketingContentSectionProps {
  variant: MarketingContentVariant
  content: MarketingContentCopy
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
  onPrimaryPress?: () => void
  onSecondaryPress?: () => void
}

interface ContentActionsProps {
  content: MarketingContentCopy
  onPrimaryPress: (() => void) | undefined
  onSecondaryPress: (() => void) | undefined
}

type ContentArrangement = 'stack' | 'split' | 'article'
type ImagePlacement = 'top' | 'middle' | 'start' | 'end' | 'none'
type ImageShape = 'wide' | 'portrait' | 'square'
type ContentSurface = 'plain' | 'card' | 'accent'

export interface MarketingContentLayout {
  arrangement: ContentArrangement
  imagePlacement: ImagePlacement
  imageShape: ImageShape
  surface: ContentSurface
  showMeta: boolean
  showQuote: boolean
  showContents: boolean
  showRelated: boolean
  showActions: boolean
  showCallout: boolean
  showBlocks: boolean
  isCompact: boolean
}

interface CopyProps {
  content: MarketingContentCopy
}

interface ImageProps {
  content: MarketingContentCopy
  shape: ImageShape
}

interface BodyProps {
  content: MarketingContentCopy
  isCompact: boolean
}

interface BlocksProps {
  blocks: readonly MarketingTextBlock[]
}

function ContentMeta({ content }: CopyProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.metaRow}>
      {[
        content.authorLabel,
        content.publishedLabel,
        content.readingTimeLabel,
      ].map(function showMetaLine(line) {
        return (
          <Text key={line} style={looks.metaText}>
            {line}
          </Text>
        )
      })}
    </View>
  )
}

function ContentImage({ content, shape }: ImageProps) {
  const looks = useLooks(describeLooks)
  const shapeLook = pickImageShapeLook(shape, looks)

  return (
    <View style={looks.imageBlock}>
      <View style={[looks.imagePanel, shapeLook]}>
        <View style={looks.imageOrnamentBar} />
        <Text style={looks.imageLabel}>{content.imageLabel}</Text>
        <View style={looks.imageOrnamentRow}>
          <View style={looks.imageOrnamentChip} />
          <View style={looks.imageOrnamentChipShort} />
        </View>
      </View>

      <Text style={looks.imageCaption}>{content.imageCaption}</Text>
    </View>
  )
}

function ContentBody({ content, isCompact }: BodyProps) {
  const looks = useLooks(describeLooks)
  const paragraphLook = isCompact ? looks.compactParagraph : looks.paragraph

  function showParagraph(paragraph: string) {
    return (
      <Text key={paragraph} style={paragraphLook}>
        {paragraph}
      </Text>
    )
  }

  function showBullet(bullet: string) {
    return (
      <View key={bullet} style={looks.bulletRow}>
        <View style={looks.bulletMark} />
        <Text style={looks.bulletText}>{bullet}</Text>
      </View>
    )
  }

  return (
    <View style={looks.body}>
      {content.paragraphs.map(showParagraph)}
      {content.bullets.map(showBullet)}
    </View>
  )
}

function ContentBlocks({ blocks }: BlocksProps) {
  const looks = useLooks(describeLooks)

  function showBlockParagraph(paragraph: string) {
    return (
      <Text key={paragraph} style={looks.blockText}>
        {paragraph}
      </Text>
    )
  }

  function showTextBlock(block: MarketingTextBlock) {
    return (
      <View key={block.id} style={looks.block}>
        <Text accessibilityRole="header" style={looks.blockTitle}>
          {block.heading}
        </Text>
        {block.paragraphs.map(showBlockParagraph)}
      </View>
    )
  }

  return <View style={looks.blockList}>{blocks.map(showTextBlock)}</View>
}

function ContentQuote({ content }: CopyProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.quoteBox}>
      <Text style={looks.quoteText}>{content.quoteText}</Text>
      <Text style={looks.quoteSource}>{content.quoteSource}</Text>
    </View>
  )
}

function ContentCallout({ content }: CopyProps) {
  const looks = useLooks(describeLooks)
  const firstBlock = content.blocks[0]
  const noteParagraphs: readonly string[] =
    firstBlock == null ? [] : firstBlock.paragraphs

  return (
    <View style={looks.callout}>
      <Text style={looks.calloutTitle}>{content.noteLabel}</Text>
      {noteParagraphs.map(function showCalloutParagraph(paragraph) {
        return (
          <Text key={paragraph} style={looks.calloutText}>
            {paragraph}
          </Text>
        )
      })}
    </View>
  )
}

function ContentContents({ content }: CopyProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.linkList}>
      <Text style={looks.contentsTitle}>{content.contentsTitle}</Text>
      {content.links.map(function showContentsLink(link) {
        return (
          <Text key={link.id} style={looks.contentsLink}>
            {link.label}
          </Text>
        )
      })}
    </View>
  )
}

function ContentRelated({ content }: CopyProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.linkList}>
      <Text style={looks.relatedTitle}>{content.relatedTitle}</Text>
      {content.links.map(function showRelatedLink(link) {
        return (
          <Text key={link.id} style={looks.relatedLink}>
            {link.label}
          </Text>
        )
      })}
    </View>
  )
}

function ContentActions({
  content,
  onPrimaryPress,
  onSecondaryPress,
}: ContentActionsProps) {
  const looks = useLooks(describeLooks)

  function handlePrimaryPress() {
    onPrimaryPress?.()
  }

  function handleSecondaryPress() {
    onSecondaryPress?.()
  }

  return (
    <View style={looks.actions}>
      <Button
        entrance="none"
        label={content.primaryActionLabel}
        onPress={handlePrimaryPress}
        size="small"
      />

      <Button
        entrance="none"
        label={content.secondaryActionLabel}
        onPress={handleSecondaryPress}
        size="small"
        variant="outline"
      />
    </View>
  )
}

export function MarketingContentSection({
  content,
  entrance = 'rise',
  style,
  variant,
  onPrimaryPress,
  onSecondaryPress,
}: MarketingContentSectionProps): ReactElement {
  const looks = useLooks(describeLooks)
  const layout = readContentLayout(variant)
  const surfaceLook = pickSurfaceLook(layout.surface, looks)
  const titleLook = layout.isCompact ? looks.compactTitle : looks.title
  const image =
    layout.imagePlacement == 'none' ? null : (
      <ContentImage content={content} shape={layout.imageShape} />
    )
  const meta = layout.showMeta ? <ContentMeta content={content} /> : null
  const heading = (
    <View style={looks.heading}>
      <Badge entrance="none" variant="outline">
        {content.eyebrow}
      </Badge>
      <Text accessibilityRole="header" style={titleLook}>
        {content.title}
      </Text>
      <Text style={looks.summary}>{content.summary}</Text>
      {meta}
    </View>
  )
  const body = <ContentBody content={content} isCompact={layout.isCompact} />
  const blocks = layout.showBlocks ? (
    <ContentBlocks blocks={content.blocks} />
  ) : null
  const quote = layout.showQuote ? <ContentQuote content={content} /> : null
  const callout = layout.showCallout ? (
    <ContentCallout content={content} />
  ) : null
  const contents = layout.showContents ? (
    <ContentContents content={content} />
  ) : null
  const related = layout.showRelated ? (
    <ContentRelated content={content} />
  ) : null
  const actions = layout.showActions ? (
    <ContentActions
      content={content}
      onPrimaryPress={onPrimaryPress}
      onSecondaryPress={onSecondaryPress}
    />
  ) : null

  if (layout.arrangement == 'article') {
    return (
      <Entrance preset={entrance} style={[looks.section, surfaceLook, style]}>
        <View style={looks.articleRow}>
          {contents == null ? null : (
            <View style={looks.articleAside}>{contents}</View>
          )}

          <View style={looks.articleMain}>
            {heading}
            {body}
            {blocks}
            {quote}
            {callout}
            {related}
            {actions}
          </View>
        </View>
      </Entrance>
    )
  }

  if (layout.arrangement == 'split') {
    return (
      <Entrance preset={entrance} style={[looks.section, surfaceLook, style]}>
        <View style={looks.splitRow}>
          {layout.imagePlacement == 'start' ? (
            <View style={looks.splitImage}>{image}</View>
          ) : null}

          <View style={looks.splitCopy}>
            {heading}
            {body}
            {quote}
            {callout}
            {related}
            {actions}
          </View>

          {layout.imagePlacement == 'end' ? (
            <View style={looks.splitImage}>{image}</View>
          ) : null}
        </View>
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance} style={[looks.section, surfaceLook, style]}>
      <View style={looks.stack}>
        {heading}
        {layout.imagePlacement == 'top' ? image : null}
        {body}
        {layout.imagePlacement == 'middle' ? image : null}
        {quote}
        {callout}
        {contents}
        {related}
        {actions}
      </View>
    </Entrance>
  )
}

const borderWidth = 1
const bulletSize = 6
const dividerSize = 3
const imageWideHeight = 168
const imagePortraitHeight = 232
const imageSquareHeight = 200
const splitImageWidth = 260
const articleAsideWidth = 180
const headingFontSize = 26

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    section: {
      width: '100%',
      alignSelf: 'stretch',
      gap: theme.dialogGap,
      padding: theme.dialogPadding,
      borderRadius: theme.radiusLarge,
    },
    surfacePlain: {
      backgroundColor: theme.background,
    },
    surfaceCard: {
      backgroundColor: theme.card,
      borderWidth,
      borderColor: theme.border,
    },
    surfaceAccent: {
      backgroundColor: theme.secondary,
    },
    stack: {
      width: '100%',
      gap: theme.dialogGap,
    },
    splitRow: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'flex-start',
      gap: theme.dialogPadding,
    },
    splitCopy: {
      flexGrow: 1,
      flexShrink: 1,
      minWidth: 0,
      gap: theme.dialogGap,
    },
    splitImage: {
      width: splitImageWidth,
      maxWidth: '100%',
      flexShrink: 1,
    },
    articleRow: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'flex-start',
      gap: theme.dialogPadding,
    },
    articleAside: {
      width: articleAsideWidth,
      maxWidth: '100%',
      gap: theme.actionGap,
    },
    articleMain: {
      flexGrow: 1,
      flexShrink: 1,
      minWidth: 0,
      gap: theme.dialogGap,
    },
    heading: {
      gap: theme.captionGap,
    },
    title: {
      color: theme.foreground,
      fontSize: headingFontSize,
      fontWeight: '600',
    },
    compactTitle: {
      color: theme.foreground,
      fontSize: theme.pageTitleSize,
      fontWeight: '600',
    },
    summary: {
      color: theme.mutedForeground,
      fontSize: theme.bodySize,
      lineHeight: 24,
    },
    metaRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: theme.actionGap,
    },
    metaText: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    body: {
      gap: theme.actionGap,
    },
    paragraph: {
      color: theme.foreground,
      fontSize: theme.bodySize,
      lineHeight: 24,
    },
    compactParagraph: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      lineHeight: 20,
    },
    bulletRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: theme.actionGap,
    },
    bulletMark: {
      width: bulletSize,
      height: bulletSize,
      marginTop: 7,
      borderRadius: bulletSize / 2,
      backgroundColor: theme.primaryInk,
    },
    bulletText: {
      flexShrink: 1,
      color: theme.foreground,
      fontSize: theme.labelSize,
      lineHeight: 20,
    },
    imageBlock: {
      width: '100%',
      gap: theme.captionGap,
    },
    imagePanel: {
      width: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.actionGap,
      padding: theme.dialogGap,
      borderWidth,
      borderColor: theme.border,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.card,
    },
    imageWide: {
      height: imageWideHeight,
    },
    imagePortrait: {
      height: imagePortraitHeight,
    },
    imageSquare: {
      height: imageSquareHeight,
    },
    imageOrnamentBar: {
      width: '60%',
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.secondary,
    },
    imageLabel: {
      color: theme.secondaryForeground,
      fontSize: theme.labelSize,
      fontWeight: '600',
      textAlign: 'center',
    },
    imageOrnamentRow: {
      flexDirection: 'row',
      gap: theme.actionGap,
    },
    imageOrnamentChip: {
      width: 40,
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.border,
    },
    imageOrnamentChipShort: {
      width: 24,
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.border,
    },
    imageCaption: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    blockList: {
      gap: theme.dialogGap,
    },
    block: {
      gap: theme.captionGap,
    },
    blockTitle: {
      color: theme.foreground,
      fontSize: theme.titleSize,
      fontWeight: '600',
    },
    blockText: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      lineHeight: 20,
    },
    quoteBox: {
      gap: theme.captionGap,
      padding: theme.dialogGap,
      borderLeftWidth: dividerSize,
      borderLeftColor: theme.ring,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.card,
    },
    quoteText: {
      color: theme.foreground,
      fontSize: theme.bodySize,
      fontStyle: 'italic',
      lineHeight: 24,
    },
    quoteSource: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    callout: {
      gap: theme.captionGap,
      padding: theme.dialogGap,
      borderWidth,
      borderColor: theme.border,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.background,
    },
    calloutTitle: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    calloutText: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      lineHeight: 20,
    },
    linkList: {
      gap: theme.actionGap,
    },
    contentsTitle: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    contentsLink: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      textDecorationLine: 'underline',
    },
    relatedTitle: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    relatedLink: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      textDecorationLine: 'underline',
    },
    actions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.actionGap,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickSurfaceLook(surface: ContentSurface, looks: Looks) {
  switch (surface) {
    case 'plain':
      return looks.surfacePlain

    case 'card':
      return looks.surfaceCard

    case 'accent':
      return looks.surfaceAccent
  }
}

function pickImageShapeLook(shape: ImageShape, looks: Looks) {
  switch (shape) {
    case 'wide':
      return looks.imageWide

    case 'portrait':
      return looks.imagePortrait

    case 'square':
      return looks.imageSquare
  }
}

export function readContentLayout(
  variant: MarketingContentVariant,
): MarketingContentLayout {
  return CONTENT_LAYOUTS[variant]
}

const CONTENT_LAYOUTS: Readonly<
  Record<MarketingContentVariant, MarketingContentLayout>
> = {
  largeImage01: {
    arrangement: 'stack',
    imagePlacement: 'top',
    imageShape: 'wide',
    surface: 'plain',
    showMeta: true,
    showQuote: false,
    showContents: false,
    showRelated: false,
    showActions: true,
    showCallout: false,
    showBlocks: false,
    isCompact: false,
  },
  largeImage02: {
    arrangement: 'stack',
    imagePlacement: 'top',
    imageShape: 'wide',
    surface: 'accent',
    showMeta: true,
    showQuote: true,
    showContents: false,
    showRelated: true,
    showActions: true,
    showCallout: false,
    showBlocks: false,
    isCompact: false,
  },
  largeImage03: {
    arrangement: 'stack',
    imagePlacement: 'top',
    imageShape: 'wide',
    surface: 'card',
    showMeta: true,
    showQuote: false,
    showContents: false,
    showRelated: false,
    showActions: false,
    showCallout: true,
    showBlocks: false,
    isCompact: false,
  },
  largeImage04: {
    arrangement: 'stack',
    imagePlacement: 'top',
    imageShape: 'wide',
    surface: 'plain',
    showMeta: false,
    showQuote: true,
    showContents: false,
    showRelated: true,
    showActions: true,
    showCallout: false,
    showBlocks: false,
    isCompact: false,
  },
  splitImage01: {
    arrangement: 'split',
    imagePlacement: 'start',
    imageShape: 'portrait',
    surface: 'plain',
    showMeta: true,
    showQuote: false,
    showContents: false,
    showRelated: false,
    showActions: true,
    showCallout: false,
    showBlocks: false,
    isCompact: false,
  },
  splitImage02: {
    arrangement: 'split',
    imagePlacement: 'end',
    imageShape: 'portrait',
    surface: 'accent',
    showMeta: true,
    showQuote: true,
    showContents: false,
    showRelated: false,
    showActions: false,
    showCallout: false,
    showBlocks: false,
    isCompact: false,
  },
  splitImage03: {
    arrangement: 'split',
    imagePlacement: 'start',
    imageShape: 'square',
    surface: 'card',
    showMeta: true,
    showQuote: false,
    showContents: false,
    showRelated: false,
    showActions: false,
    showCallout: true,
    showBlocks: false,
    isCompact: false,
  },
  splitImage04: {
    arrangement: 'split',
    imagePlacement: 'end',
    imageShape: 'square',
    surface: 'plain',
    showMeta: false,
    showQuote: false,
    showContents: false,
    showRelated: true,
    showActions: true,
    showCallout: false,
    showBlocks: false,
    isCompact: false,
  },
  alternative01: {
    arrangement: 'stack',
    imagePlacement: 'middle',
    imageShape: 'wide',
    surface: 'plain',
    showMeta: true,
    showQuote: true,
    showContents: false,
    showRelated: false,
    showActions: false,
    showCallout: false,
    showBlocks: false,
    isCompact: false,
  },
  alternative02: {
    arrangement: 'split',
    imagePlacement: 'end',
    imageShape: 'portrait',
    surface: 'accent',
    showMeta: true,
    showQuote: true,
    showContents: false,
    showRelated: false,
    showActions: false,
    showCallout: true,
    showBlocks: false,
    isCompact: false,
  },
  alternative03: {
    arrangement: 'stack',
    imagePlacement: 'none',
    imageShape: 'wide',
    surface: 'plain',
    showMeta: true,
    showQuote: true,
    showContents: false,
    showRelated: false,
    showActions: false,
    showCallout: true,
    showBlocks: false,
    isCompact: false,
  },
  simple: {
    arrangement: 'stack',
    imagePlacement: 'none',
    imageShape: 'wide',
    surface: 'plain',
    showMeta: false,
    showQuote: false,
    showContents: false,
    showRelated: false,
    showActions: true,
    showCallout: false,
    showBlocks: false,
    isCompact: true,
  },
  additionalSplitImage01: {
    arrangement: 'split',
    imagePlacement: 'start',
    imageShape: 'square',
    surface: 'card',
    showMeta: true,
    showQuote: false,
    showContents: false,
    showRelated: true,
    showActions: false,
    showCallout: false,
    showBlocks: false,
    isCompact: false,
  },
  additionalSplitImage02: {
    arrangement: 'split',
    imagePlacement: 'end',
    imageShape: 'portrait',
    surface: 'accent',
    showMeta: true,
    showQuote: true,
    showContents: false,
    showRelated: false,
    showActions: true,
    showCallout: false,
    showBlocks: false,
    isCompact: false,
  },
  additionalSplitImage03: {
    arrangement: 'split',
    imagePlacement: 'start',
    imageShape: 'square',
    surface: 'plain',
    showMeta: false,
    showQuote: false,
    showContents: false,
    showRelated: false,
    showActions: true,
    showCallout: true,
    showBlocks: false,
    isCompact: false,
  },
  simple01: {
    arrangement: 'stack',
    imagePlacement: 'none',
    imageShape: 'wide',
    surface: 'plain',
    showMeta: true,
    showQuote: false,
    showContents: false,
    showRelated: false,
    showActions: true,
    showCallout: false,
    showBlocks: false,
    isCompact: true,
  },
  simple02: {
    arrangement: 'stack',
    imagePlacement: 'none',
    imageShape: 'wide',
    surface: 'accent',
    showMeta: false,
    showQuote: true,
    showContents: false,
    showRelated: false,
    showActions: false,
    showCallout: false,
    showBlocks: false,
    isCompact: true,
  },
  simple03: {
    arrangement: 'stack',
    imagePlacement: 'none',
    imageShape: 'wide',
    surface: 'card',
    showMeta: true,
    showQuote: false,
    showContents: false,
    showRelated: false,
    showActions: false,
    showCallout: true,
    showBlocks: false,
    isCompact: true,
  },
  simple04: {
    arrangement: 'stack',
    imagePlacement: 'none',
    imageShape: 'wide',
    surface: 'plain',
    showMeta: false,
    showQuote: false,
    showContents: false,
    showRelated: true,
    showActions: false,
    showCallout: false,
    showBlocks: false,
    isCompact: true,
  },
  simple05: {
    arrangement: 'stack',
    imagePlacement: 'none',
    imageShape: 'wide',
    surface: 'accent',
    showMeta: true,
    showQuote: false,
    showContents: false,
    showRelated: false,
    showActions: true,
    showCallout: true,
    showBlocks: false,
    isCompact: true,
  },
  richText01: {
    arrangement: 'article',
    imagePlacement: 'none',
    imageShape: 'wide',
    surface: 'plain',
    showMeta: true,
    showQuote: true,
    showContents: true,
    showRelated: true,
    showActions: false,
    showCallout: false,
    showBlocks: true,
    isCompact: false,
  },
  richText02: {
    arrangement: 'article',
    imagePlacement: 'none',
    imageShape: 'wide',
    surface: 'accent',
    showMeta: true,
    showQuote: false,
    showContents: false,
    showRelated: true,
    showActions: false,
    showCallout: true,
    showBlocks: true,
    isCompact: false,
  },
}

export const MARKETING_CONTENT_VARIANTS: readonly MarketingContentVariant[] = [
  'largeImage01',
  'largeImage02',
  'largeImage03',
  'largeImage04',
  'splitImage01',
  'splitImage02',
  'splitImage03',
  'splitImage04',
  'alternative01',
  'alternative02',
  'alternative03',
  'simple',
  'additionalSplitImage01',
  'additionalSplitImage02',
  'additionalSplitImage03',
  'simple01',
  'simple02',
  'simple03',
  'simple04',
  'simple05',
  'richText01',
  'richText02',
]

prepareLooks(describeLooks)
