import type { ReactElement } from 'react'
import {
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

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
  logoText: TextStyle
  logoTextMasked: TextStyle
  name: TextStyle
  plate: ViewStyle
  quote: TextStyle
  role: TextStyle
  rule: ViewStyle
  section: ViewStyle
  supporting: TextStyle
  title: TextStyle
}

const LOGO_COLUMNS = 5

export function SocialProofLogoStrip({
  appearance = 'default',
  logos,
  masked = false,
  style,
}: SocialProofLogoStripProps) {
  const looks = useLooks(describeLooks)
  const palette = readSocialProofPalette(appearance, looks)
  const logoRows = groupLogosInRows(logos, LOGO_COLUMNS)

  function showWordmark(logo: SocialProofLogo) {
    if (masked) {
      return (
        <View key={logo.id} style={looks.logo}>
          <Text style={[looks.logoText, palette.logoTextMasked]}>
            {logo.label}
          </Text>
        </View>
      )
    }

    return (
      <View key={logo.id} style={looks.logo}>
        <View style={[looks.plate, looks.logoPlate, palette.plate]} />
        <Text style={[looks.logoText, palette.logoText]}>{logo.label}</Text>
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
  const looks = useLooks(describeLooks)
  const palette = readSocialProofPalette(appearance, looks)

  return (
    <View style={[looks.card, palette.card, style]}>
      {appearance == 'brand' && (
        <View style={[looks.plate, looks.cardPlate, palette.plate]} />
      )}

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
  const looks = useLooks(describeLooks)
  const palette = readSocialProofPalette(appearance, looks)

  function showMention(mention: SocialProofMention) {
    return (
      <View key={mention.id} style={looks.mention}>
        <View style={looks.mentionHead}>
          <Text style={[looks.publication, palette.name]}>
            {mention.publication}
          </Text>
          <Text style={[looks.date, palette.role]}>{mention.date}</Text>
        </View>

        <Text style={[looks.headline, palette.quote]}>{mention.headline}</Text>
        <View style={[looks.rule, palette.rule]} />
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
  const looks = useLooks(describeLooks)
  const palette = readSocialProofPalette(appearance, looks)
  const headingLook = pickHeadingLook(variant, looks)
  const headingTextLooks: TextStyle[] = []

  if (headingLook == looks.headingCenter) {
    headingTextLooks.push(looks.centeredText)
  }

  const body = showSocialProofBody(
    { appearance, logos, mentions, quote, quotes, variant },
    looks,
  )

  return (
    <View style={[looks.section, palette.section, style]}>
      <View style={headingLook}>
        <Text style={[looks.eyebrow, palette.eyebrow]}>{eyebrow}</Text>
        <Text style={[looks.title, palette.title, headingTextLooks]}>
          {title}
        </Text>
        <Text style={[looks.supporting, palette.supporting, headingTextLooks]}>
          {supporting}
        </Text>
      </View>

      {body}
    </View>
  )
}

const softWordsOpacity = 0.9
const softLineOpacity = 0.25
const softPlateOpacity = 0.1

const cardMinWidth = 220
const dualMinWidth = 240
const sectionMaxWidth = 960
const headlineLineHeight = 36
const wideTracking = 0.8
const bodyLineHeight = 24
const borderWidth = 1

export function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    // One pixel past every side, so it also covers the border of its parent.
    plate: {
      position: 'absolute',
      top: -borderWidth,
      right: -borderWidth,
      bottom: -borderWidth,
      left: -borderWidth,
      borderWidth: borderWidth,
    },
    neutralPlate: {
      borderColor: theme.border,
      backgroundColor: theme.card,
    },
    brandPlate: {
      borderColor: theme.primaryForeground,
      backgroundColor: theme.primaryForeground,
      opacity: softPlateOpacity,
    },
    section: {
      width: '100%',
      maxWidth: sectionMaxWidth,
      gap: 28,
      padding: theme.dialogPadding,
      borderWidth: borderWidth,
      borderRadius: theme.radiusLarge,
    },
    neutralSection: {
      borderColor: theme.border,
      backgroundColor: theme.background,
    },
    brandSection: {
      borderColor: theme.primary,
      backgroundColor: theme.primary,
    },
    headingCenter: {
      alignSelf: 'center',
      alignItems: 'center',
      gap: theme.captionGap,
      maxWidth: 640,
    },
    centeredText: {
      textAlign: 'center',
    },
    headingStart: {
      alignItems: 'flex-start',
      gap: theme.captionGap,
    },
    eyebrow: {
      fontSize: theme.labelSize,
      fontWeight: '600',
      letterSpacing: wideTracking,
    },
    neutralEyebrow: {
      color: theme.mutedForeground,
    },
    brandEyebrow: {
      color: theme.primaryForeground,
      opacity: softWordsOpacity,
    },
    title: {
      fontSize: theme.pageTitleSize,
      fontWeight: '600',
      lineHeight: headlineLineHeight,
    },
    neutralTitle: {
      color: theme.foreground,
    },
    brandTitle: {
      color: theme.primaryForeground,
    },
    supporting: {
      fontSize: theme.bodySize,
      lineHeight: bodyLineHeight,
    },
    neutralSupporting: {
      color: theme.mutedForeground,
    },
    brandSupporting: {
      color: theme.primaryForeground,
      opacity: softWordsOpacity,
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
      borderWidth: borderWidth,
      borderColor: theme.transparent,
    },
    logoPlate: {
      borderRadius: theme.radiusMedium,
    },
    logoText: {
      fontSize: theme.titleSize,
      fontWeight: '600',
    },
    neutralLogoText: {
      color: theme.secondaryForeground,
    },
    brandLogoText: {
      color: theme.primaryForeground,
    },
    neutralLogoTextMasked: {
      color: theme.mutedForeground,
    },
    brandLogoTextMasked: {
      color: theme.primaryForeground,
      opacity: softWordsOpacity,
    },
    card: {
      flexGrow: 1,
      gap: theme.dialogGap,
      padding: theme.dialogPadding,
      borderWidth: borderWidth,
      borderRadius: theme.radiusLarge,
    },
    neutralCard: {
      borderColor: theme.border,
      backgroundColor: theme.card,
    },
    brandCard: {
      borderColor: theme.transparent,
    },
    cardPlate: {
      borderRadius: theme.radiusLarge,
    },
    cardLogo: {
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    quote: {
      fontSize: theme.bodySize,
      lineHeight: bodyLineHeight,
    },
    neutralQuote: {
      color: theme.foreground,
    },
    brandQuote: {
      color: theme.primaryForeground,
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
      color: theme.primaryForeground,
    },
    role: {
      fontSize: theme.labelSize,
    },
    neutralRole: {
      color: theme.mutedForeground,
    },
    brandRole: {
      color: theme.primaryForeground,
      opacity: softWordsOpacity,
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
      flexBasis: dualMinWidth,
      flexShrink: 1,
    },
    cardGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.dialogGap,
    },
    cardTile: {
      flexBasis: cardMinWidth,
      flexShrink: 1,
    },
    mentions: {
      width: '100%',
      gap: theme.actionGap,
    },
    mention: {
      gap: theme.captionGap,
      paddingBottom: theme.dialogGap + borderWidth,
    },
    rule: {
      position: 'absolute',
      right: 0,
      bottom: 0,
      left: 0,
      height: borderWidth,
    },
    neutralRule: {
      backgroundColor: theme.border,
    },
    brandRule: {
      backgroundColor: theme.primaryForeground,
      opacity: softLineOpacity,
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

  return looks
}

type Looks = ReturnType<typeof describeLooks>

export function readSocialProofPalette(
  appearance: SocialProofAppearance,
  looks: Looks,
): SocialProofPalette {
  if (appearance == 'brand') {
    return {
      card: looks.brandCard,
      eyebrow: looks.brandEyebrow,
      logoText: looks.brandLogoText,
      logoTextMasked: looks.brandLogoTextMasked,
      name: looks.brandName,
      plate: looks.brandPlate,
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
    logoText: looks.neutralLogoText,
    logoTextMasked: looks.neutralLogoTextMasked,
    name: looks.neutralName,
    plate: looks.neutralPlate,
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

function pickHeadingLook(variant: SocialProofVariant, looks: Looks) {
  const isStartAligned =
    variant == 'fullWidthDual' || variant == 'pressMentions'

  if (isStartAligned) {
    return looks.headingStart
  }

  return looks.headingCenter
}

interface SocialProofBodyParts {
  appearance: SocialProofAppearance
  logos: readonly SocialProofLogo[]
  mentions: readonly SocialProofMention[]
  quote: SocialProofQuote
  quotes: readonly SocialProofQuote[]
  variant: SocialProofVariant
}

function showDualCards(
  { appearance, logos, quote, quotes }: SocialProofBodyParts,
  looks: Looks,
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
  { appearance, logos, quotes }: SocialProofBodyParts,
  looks: Looks,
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
  parts: SocialProofBodyParts,
  looks: Looks,
): ReactElement {
  const { appearance, logos, mentions, quote } = parts

  switch (parts.variant) {
    case 'fullWidthLogos':
      return <SocialProofLogoStrip appearance={appearance} logos={logos} />

    case 'fullWidthMasked':
      return (
        <SocialProofLogoStrip appearance={appearance} logos={logos} masked />
      )

    case 'fullWidthDual':
      return showDualCards(parts, looks)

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
      return showQuoteGrid(parts, looks)
  }
}

prepareLooks(describeLooks)
