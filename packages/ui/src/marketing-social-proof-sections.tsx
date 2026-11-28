import type { ReactElement } from 'react'
import {
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { theme } from './theme'

export type SocialProofAppearance = 'default' | 'brand'

export type SocialProofVariant =
  | 'fullWidthLogos'
  | 'fullWidthDual'
  | 'fullWidthMasked'
  | 'singleCard'
  | 'pressMentions'
  | 'multipleCards'

export interface SocialProofLogo {
  id: string
  label: string
}

export interface SocialProofQuote {
  id: string
  quote: string
  name: string
  role: string
}

export interface SocialProofMention {
  id: string
  publication: string
  headline: string
  date: string
}

export interface SocialProofLogoStripProps {
  logos: readonly SocialProofLogo[]
  appearance?: SocialProofAppearance
  masked?: boolean
  style?: StyleProp<ViewStyle>
}

export interface SocialProofQuoteCardProps {
  quote: SocialProofQuote
  appearance?: SocialProofAppearance
  logoLabel?: string | null
  style?: StyleProp<ViewStyle>
}

export interface SocialProofPressMentionsProps {
  mentions: readonly SocialProofMention[]
  appearance?: SocialProofAppearance
  style?: StyleProp<ViewStyle>
}

export interface MarketingSocialProofSectionsProps {
  eyebrow: string
  logos: readonly SocialProofLogo[]
  mentions: readonly SocialProofMention[]
  quote: SocialProofQuote
  quotes: readonly SocialProofQuote[]
  supporting: string
  title: string
  variant: SocialProofVariant
  appearance?: SocialProofAppearance
  style?: StyleProp<ViewStyle>
}

interface SocialProofPalette {
  card: ViewStyle
  eyebrow: TextStyle
  logo: ViewStyle
  logoText: TextStyle
  name: TextStyle
  quote: TextStyle
  role: TextStyle
  rule: ViewStyle
  section: ViewStyle
  supporting: TextStyle
  title: TextStyle
}

export function SocialProofLogoStrip({
  appearance = 'default',
  logos,
  masked = false,
  style,
}: SocialProofLogoStripProps) {
  const palette = readSocialProofPalette(appearance)
  const logoRows = groupLogosInRows(logos, 5)

  function showWordmark(logo: SocialProofLogo) {
    const wordmarkLook = masked
      ? [looks.logo, palette.logo, looks.logoMasked]
      : [looks.logo, palette.logo]
    const textLook = masked
      ? [looks.logoText, palette.logoText, looks.logoTextMasked]
      : [looks.logoText, palette.logoText]

    return (
      <View key={logo.id} style={wordmarkLook}>
        <Text style={textLook}>{logo.label}</Text>
      </View>
    )
  }

  function showRow(row: readonly SocialProofLogo[]) {
    const rowKey = row[0]?.id ?? 'more'

    return (
      <View key={rowKey} style={looks.logoRow}>
        {row.map(showWordmark)}
      </View>
    )
  }

  return <View style={[looks.logoRows, style]}>{logoRows.map(showRow)}</View>
}

export function SocialProofQuoteCard({
  appearance = 'default',
  logoLabel,
  quote,
  style,
}: SocialProofQuoteCardProps) {
  const palette = readSocialProofPalette(appearance)

  return (
    <View style={[looks.card, palette.card, style]}>
      {logoLabel == null ? null : (
        <Text style={[looks.cardLogo, palette.logoText]}>{logoLabel}</Text>
      )}

      <Text style={[looks.quote, palette.quote]}>{quote.quote}</Text>

      <View style={looks.attribution}>
        <Text style={[looks.name, palette.name]}>{quote.name}</Text>
        <Text style={[looks.role, palette.role]}>{quote.role}</Text>
      </View>
    </View>
  )
}

export function SocialProofPressMentions({
  appearance = 'default',
  mentions,
  style,
}: SocialProofPressMentionsProps) {
  const palette = readSocialProofPalette(appearance)

  function showMention(mention: SocialProofMention) {
    return (
      <View key={mention.id} style={[looks.mention, palette.rule]}>
        <View style={looks.mentionHead}>
          <Text style={[looks.publication, palette.name]}>
            {mention.publication}
          </Text>
          <Text style={[looks.date, palette.role]}>{mention.date}</Text>
        </View>

        <Text style={[looks.headline, palette.quote]}>{mention.headline}</Text>
      </View>
    )
  }

  return (
    <View style={[looks.mentions, style]}>{mentions.map(showMention)}</View>
  )
}

export function MarketingSocialProofSections({
  appearance = 'default',
  eyebrow,
  logos,
  mentions,
  quote,
  quotes,
  style,
  supporting,
  title,
  variant,
}: MarketingSocialProofSectionsProps) {
  const palette = readSocialProofPalette(appearance)
  const headingLook = pickHeadingLook(variant)
  const body = showSocialProofBody(
    appearance,
    logos,
    mentions,
    quote,
    quotes,
    variant,
  )

  return (
    <View style={[looks.section, palette.section, style]}>
      <View style={headingLook}>
        <Text style={[looks.eyebrow, palette.eyebrow]}>{eyebrow}</Text>
        <Text style={[looks.title, palette.title]}>{title}</Text>
        <Text style={[looks.supporting, palette.supporting]}>{supporting}</Text>
      </View>

      {body}
    </View>
  )
}

const BRAND_CARD_BORDER = '#6366f1'
const BRAND_FOREGROUND = '#eef2ff'

const BODY_LINE_HEIGHT = 24
const BORDER_WIDTH = 1

const BRAND_SURFACE = '#312e81'
const BRAND_SURFACE_BORDER = '#4338ca'
const BRAND_CARD = '#3730a3'
const BRAND_MUTED = '#c7d2fe'
const BRAND_ACCENT = '#a5b4fc'

const looks = StyleSheet.create({
  section: {
    width: '100%',
    maxWidth: 960,
    gap: 28,
    padding: 40,
    borderWidth: BORDER_WIDTH,
    borderRadius: theme.radiusLarge,
  },
  neutralSection: {
    borderColor: theme.border,
    backgroundColor: theme.background,
  },
  brandSection: {
    borderColor: BRAND_SURFACE_BORDER,
    backgroundColor: BRAND_SURFACE,
  },
  headingCenter: {
    alignSelf: 'center',
    alignItems: 'center',
    gap: theme.captionGap,
    maxWidth: 640,
  },
  headingStart: {
    alignItems: 'flex-start',
    gap: theme.captionGap,
  },
  eyebrow: {
    fontSize: theme.labelSize,
    fontWeight: '600',
    letterSpacing: 0.8,
  },
  neutralEyebrow: {
    color: theme.mutedForeground,
  },
  brandEyebrow: {
    color: BRAND_ACCENT,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    lineHeight: 30,
  },
  neutralTitle: {
    color: theme.foreground,
  },
  brandTitle: {
    color: BRAND_FOREGROUND,
  },
  supporting: {
    fontSize: theme.bodySize,
    lineHeight: BODY_LINE_HEIGHT,
  },
  neutralSupporting: {
    color: theme.mutedForeground,
  },
  brandSupporting: {
    color: BRAND_MUTED,
  },
  logoRows: {
    width: '100%',
    gap: theme.actionGap,
  },
  logoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: theme.actionGap,
  },
  logo: {
    minWidth: 120,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.buttonPaddingHorizontal,
    paddingVertical: theme.buttonPaddingSmall,
    borderWidth: BORDER_WIDTH,
    borderRadius: theme.radiusMedium,
  },
  neutralLogo: {
    borderColor: theme.border,
    backgroundColor: theme.card,
  },
  brandLogo: {
    borderColor: BRAND_CARD_BORDER,
    backgroundColor: BRAND_CARD,
  },
  logoMasked: {
    borderColor: theme.transparent,
    backgroundColor: theme.transparent,
  },
  logoText: {
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  neutralLogoText: {
    color: theme.secondaryForeground,
  },
  brandLogoText: {
    color: BRAND_FOREGROUND,
  },
  logoTextMasked: {
    color: theme.mutedForeground,
    opacity: 0.5,
  },
  card: {
    flexGrow: 1,
    gap: theme.dialogGap,
    padding: theme.dialogPadding,
    borderWidth: BORDER_WIDTH,
    borderRadius: theme.radiusLarge,
  },
  neutralCard: {
    borderColor: theme.border,
    backgroundColor: theme.card,
  },
  brandCard: {
    borderColor: BRAND_CARD_BORDER,
    backgroundColor: BRAND_CARD,
  },
  cardLogo: {
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  quote: {
    fontSize: theme.bodySize,
    lineHeight: BODY_LINE_HEIGHT,
  },
  neutralQuote: {
    color: theme.foreground,
  },
  brandQuote: {
    color: BRAND_FOREGROUND,
  },
  attribution: {
    gap: 2,
  },
  name: {
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  neutralName: {
    color: theme.foreground,
  },
  brandName: {
    color: BRAND_FOREGROUND,
  },
  role: {
    fontSize: theme.labelSize,
  },
  neutralRole: {
    color: theme.mutedForeground,
  },
  brandRole: {
    color: BRAND_MUTED,
  },
  singleCard: {
    alignItems: 'center',
    width: '100%',
  },
  dualRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.dialogGap,
  },
  dualCell: {
    minWidth: 240,
  },
  cardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.dialogGap,
  },
  cardTile: {
    minWidth: 220,
  },
  mentions: {
    width: '100%',
    gap: theme.actionGap,
  },
  mention: {
    gap: theme.captionGap,
    paddingBottom: theme.dialogGap,
    borderBottomWidth: BORDER_WIDTH,
  },
  neutralRule: {
    borderBottomColor: theme.border,
  },
  brandRule: {
    borderBottomColor: BRAND_CARD_BORDER,
  },
  mentionHead: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: theme.actionGap,
  },
  publication: {
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  date: {
    fontSize: theme.labelSize,
  },
  headline: {
    fontSize: theme.bodySize,
    lineHeight: 22,
  },
})

export function readSocialProofPalette(
  appearance: SocialProofAppearance,
): SocialProofPalette {
  if (appearance == 'brand') {
    return {
      card: looks.brandCard,
      eyebrow: looks.brandEyebrow,
      logo: looks.brandLogo,
      logoText: looks.brandLogoText,
      name: looks.brandName,
      quote: looks.brandQuote,
      role: looks.brandRole,
      rule: looks.brandRule,
      section: looks.brandSection,
      supporting: looks.brandSupporting,
      title: looks.brandTitle,
    }
  }

  return {
    card: looks.neutralCard,
    eyebrow: looks.neutralEyebrow,
    logo: looks.neutralLogo,
    logoText: looks.neutralLogoText,
    name: looks.neutralName,
    quote: looks.neutralQuote,
    role: looks.neutralRole,
    rule: looks.neutralRule,
    section: looks.neutralSection,
    supporting: looks.neutralSupporting,
    title: looks.neutralTitle,
  }
}

export function groupLogosInRows<T>(
  items: readonly T[],
  perRow: number,
): T[][] {
  const columnCount = Math.max(perRow, 1)
  const rows: T[][] = []

  for (let start = 0; start < items.length; start += columnCount) {
    rows.push(items.slice(start, start + columnCount))
  }

  return rows
}

function pickHeadingLook(variant: SocialProofVariant) {
  const isStartAligned =
    variant == 'fullWidthDual' || variant == 'pressMentions'

  if (isStartAligned) {
    return looks.headingStart
  }

  return looks.headingCenter
}

function showDualCards(
  appearance: SocialProofAppearance,
  logos: readonly SocialProofLogo[],
  quote: SocialProofQuote,
  quotes: readonly SocialProofQuote[],
): ReactElement {
  const first = quotes[0] ?? quote
  const second = quotes[1] ?? quotes[0] ?? quote

  return (
    <View style={looks.dualRow}>
      <SocialProofQuoteCard
        appearance={appearance}
        logoLabel={logos[0]?.label ?? null}
        quote={first}
        style={looks.dualCell}
      />
      <SocialProofQuoteCard
        appearance={appearance}
        logoLabel={logos[1]?.label ?? null}
        quote={second}
        style={looks.dualCell}
      />
    </View>
  )
}

function showQuoteGrid(
  appearance: SocialProofAppearance,
  logos: readonly SocialProofLogo[],
  quotes: readonly SocialProofQuote[],
): ReactElement {
  function showCard(quote: SocialProofQuote, cardIndex: number) {
    return (
      <SocialProofQuoteCard
        appearance={appearance}
        key={quote.id}
        logoLabel={logos[cardIndex]?.label ?? null}
        quote={quote}
        style={looks.cardTile}
      />
    )
  }

  return <View style={looks.cardGrid}>{quotes.map(showCard)}</View>
}

function showSocialProofBody(
  appearance: SocialProofAppearance,
  logos: readonly SocialProofLogo[],
  mentions: readonly SocialProofMention[],
  quote: SocialProofQuote,
  quotes: readonly SocialProofQuote[],
  variant: SocialProofVariant,
): ReactElement {
  switch (variant) {
    case 'fullWidthLogos':
      return <SocialProofLogoStrip appearance={appearance} logos={logos} />

    case 'fullWidthMasked':
      return (
        <SocialProofLogoStrip appearance={appearance} logos={logos} masked />
      )

    case 'fullWidthDual':
      return showDualCards(appearance, logos, quote, quotes)

    case 'singleCard':
      return (
        <View style={looks.singleCard}>
          <SocialProofQuoteCard
            appearance={appearance}
            logoLabel={logos[0]?.label ?? null}
            quote={quote}
          />
        </View>
      )

    case 'pressMentions':
      return (
        <SocialProofPressMentions appearance={appearance} mentions={mentions} />
      )

    case 'multipleCards':
      return showQuoteGrid(appearance, logos, quotes)
  }
}
