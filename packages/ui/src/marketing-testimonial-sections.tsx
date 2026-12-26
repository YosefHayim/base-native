import type { ReactElement } from 'react'
import {
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import { Avatar, AvatarFallback } from './avatar'
import { Button } from './button'
import { Entrance, type EntrancePreset } from './entrance'
import { RatingStars } from './rating-stars'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

export type TestimonialsLayout =
  | 'abstractImage'
  | 'additionalCentered01'
  | 'additionalCentered02'
  | 'additionalCentered03'
  | 'additionalLeftAligned'
  | 'brandedCard'
  | 'brandedSocialCards01'
  | 'brandedSocialCards02'
  | 'brandedSocialCards03'
  | 'brandedSplitImageCard'
  | 'caseStudyCards'
  | 'centered01'
  | 'centered02'
  | 'centered03'
  | 'glassCards01'
  | 'glassCards02'
  | 'glassCards03'
  | 'leftAligned'
  | 'socialCards01'
  | 'socialCards02'
  | 'socialCards03'
  | 'splitImage01'
  | 'splitImage02'
  | 'splitImage03'
  | 'splitImageCard'
  | 'standardCard'

export type TestimonialVariant = 'default' | 'brand'

export type TestimonialCardLayout = 'outlined' | 'soft' | 'glass' | 'social'

export interface TestimonialEntry {
  id: string
  initials: string
  quote: string
  name: string
  role: string
  company: string
  rating: number
}

export interface TestimonialSectionCopy {
  eyebrow: string
  headline: string
  description: string
  visualLabel: string
  logoLabel: string
  ratingLabel: string
  actionLabel: string
  metric: string
  metricLabel: string
}

export interface MarketingTestimonialsProps {
  copy: TestimonialSectionCopy
  entries: readonly TestimonialEntry[]
  layout: TestimonialsLayout
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
  onPrimaryPress?: () => void
}

// The handler travels with the words, so every layout hands it to its action.
interface TestimonialContent extends TestimonialSectionCopy {
  onPrimaryPress?: (() => void) | undefined
}

interface TestimonialActionProps {
  copy: TestimonialContent
}

export interface TestimonialCardProps {
  copy: TestimonialSectionCopy
  entry: TestimonialEntry
  layout?: TestimonialCardLayout
  variant?: TestimonialVariant
  showVisual?: boolean
  showMetric?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface HeadingProps {
  align: 'center' | 'start'
  copy: TestimonialSectionCopy
  tone: TestimonialVariant
}

interface ProgressDotsProps {
  tone: TestimonialVariant
}

interface QuoteFeatureProps {
  align: 'center' | 'start'
  copy: TestimonialSectionCopy
  entry: TestimonialEntry
  tone: TestimonialVariant
}

interface AttributionProps {
  align: 'center' | 'start'
  entry: TestimonialEntry
  tone: TestimonialVariant
}

interface VisualPanelProps {
  label: string
  shape: 'wide' | 'tall' | 'tallAlt' | 'tile' | 'banner'
  tone: TestimonialVariant
}

interface LabelPlateProps {
  label: string
  tone: TestimonialVariant
}

interface MetricProps {
  copy: TestimonialSectionCopy
  tone: TestimonialVariant
}

interface RatingPillProps {
  label: string
  rating: number
  tone: TestimonialVariant
}

interface CardGridProps {
  columns: 'two' | 'three'
  copy: TestimonialSectionCopy
  entries: readonly TestimonialEntry[]
  shape: TestimonialCardLayout
  tone: TestimonialVariant
  stacked: boolean
  showMetric: boolean
}

interface LayoutProps {
  chosen: readonly TestimonialEntry[]
  copy: TestimonialContent
  lead: TestimonialEntry
  second: TestimonialEntry
  third: TestimonialEntry
  tone: TestimonialVariant
  variant: TestimonialsLayout
}

function Attribution({ align, entry, tone }: AttributionProps) {
  const looks = useLooks(describeLooks)
  const ink = pickToneLooks(tone, looks)
  const rowLook = align === 'center' ? looks.rowCenter : looks.rowStart

  return (
    <View style={[looks.attribution, rowLook]}>
      <Avatar entrance="none" size="lg">
        <AvatarFallback>{entry.initials}</AvatarFallback>
      </Avatar>

      <View style={[looks.attributionCopy, rowLook]}>
        <Text style={[looks.personName, ink.text]}>{entry.name}</Text>
        <Text style={[looks.personRole, ink.muted]}>{entry.role}</Text>
        <Text style={[looks.personCompany, ink.muted]}>{entry.company}</Text>
      </View>
    </View>
  )
}

function SectionHeading({ align, copy, tone }: HeadingProps) {
  const looks = useLooks(describeLooks)
  const ink = pickToneLooks(tone, looks)
  const alignLook =
    align === 'center' ? looks.headingCenter : looks.headingStart
  const titleLook = align === 'center' ? looks.titleCenter : looks.titleStart

  return (
    <View style={[looks.heading, alignLook]}>
      <Text style={[looks.eyebrow, ink.muted]}>{copy.eyebrow}</Text>
      <Text
        accessibilityRole="header"
        style={[looks.title, titleLook, ink.text]}
      >
        {copy.headline}
      </Text>
      <Text style={[looks.supporting, titleLook, ink.muted]}>
        {copy.description}
      </Text>
    </View>
  )
}

function VisualPanel({ label, shape, tone }: VisualPanelProps) {
  const looks = useLooks(describeLooks)
  const ink = pickToneLooks(tone, looks)
  const shapeLook = pickVisualShape(shape, looks)

  return (
    <View style={[looks.visual, shapeLook, ink.visualPlate]}>
      <View style={[looks.visualGlyph, ink.visualAccent]} />
      <Text style={[looks.visualLabel, ink.visualInk]}>{label}</Text>
      <View style={[looks.visualBase, ink.visualAccent]} />
    </View>
  )
}

function LogoPlate({ label, tone }: LabelPlateProps) {
  const looks = useLooks(describeLooks)
  const ink = pickToneLooks(tone, looks)

  if (label == '') {
    return null
  }

  return (
    <View style={[looks.logoPlate, ink.border]}>
      <Text style={[looks.logoLabel, ink.muted]}>{label}</Text>
    </View>
  )
}

function MetricStrip({ copy, tone }: MetricProps) {
  const looks = useLooks(describeLooks)
  const ink = pickToneLooks(tone, looks)

  return (
    <View style={[looks.metricStrip, ink.border]}>
      <Text style={[looks.metricValue, ink.text]}>{copy.metric}</Text>
      <Text style={[looks.metricCaption, ink.muted]}>{copy.metricLabel}</Text>
    </View>
  )
}

function RatingPill({ label, rating, tone }: RatingPillProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const ink = pickToneLooks(tone, looks)

  return (
    <View style={[looks.ratingPill, ink.border]}>
      <RatingStars
        color={pickStarColor(tone, theme)}
        entrance="none"
        size="sm"
        value={rating}
      />
      <Text style={[looks.ratingPillLabel, ink.muted]}>{label}</Text>
    </View>
  )
}

function TestimonialAction({ copy }: TestimonialActionProps) {
  function handlePrimaryPress() {
    copy.onPrimaryPress?.()
  }

  return (
    <Button
      entrance="none"
      label={copy.actionLabel}
      onPress={handlePrimaryPress}
      size="sm"
    />
  )
}

function ProgressDots({ tone }: ProgressDotsProps) {
  const looks = useLooks(describeLooks)
  const currentLooks: StyleProp<ViewStyle>[] = [looks.dotCurrent]
  const otherLooks: StyleProp<ViewStyle>[] = [looks.dot]

  // The primary dot is the same color as the brand surface.
  if (tone == 'brand') {
    currentLooks.push(looks.dotCurrentBrand)
    otherLooks.push(looks.dotBrand)
  }

  return (
    <View style={looks.dots}>
      <View style={currentLooks} />
      <View style={otherLooks} />
      <View style={otherLooks} />
    </View>
  )
}

function QuoteFeature({ align, copy, entry, tone }: QuoteFeatureProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const ink = pickToneLooks(tone, looks)
  const alignLook =
    align === 'center' ? looks.featureCenter : looks.featureStart
  const quoteLook = align === 'center' ? looks.quoteCenter : looks.quoteStart

  return (
    <View style={[looks.feature, alignLook]}>
      <View style={looks.ratingRow}>
        <RatingStars
          color={pickStarColor(tone, theme)}
          entrance="none"
          size="sm"
          value={entry.rating}
        />
        <Text style={[looks.ratingLabel, ink.muted]}>{copy.ratingLabel}</Text>
      </View>

      <Text style={[looks.featureQuote, quoteLook, ink.text]}>
        {entry.quote}
      </Text>

      <Attribution align={align} entry={entry} tone={tone} />
    </View>
  )
}

export function TestimonialCard({
  copy,
  entry,
  layout = 'outlined',
  variant = 'default',
  showVisual = false,
  showMetric = false,
  style,
  entrance = 'none',
}: TestimonialCardProps): ReactElement {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const ink = pickToneLooks(variant, looks)
  const shapeLook = pickCardShape(layout, looks)
  const visual = showVisual ? (
    <VisualPanel label={copy.visualLabel} shape="tile" tone={variant} />
  ) : null
  const metric = showMetric ? <MetricStrip copy={copy} tone={variant} /> : null

  return (
    <Entrance preset={entrance} style={style}>
      <View style={[looks.card, shapeLook, ink.plate, ink.border]}>
        {visual}

        <View style={looks.ratingRow}>
          <RatingStars
            color={pickStarColor(variant, theme)}
            entrance="none"
            size="sm"
            value={entry.rating}
          />
          <Text style={[looks.ratingLabel, ink.muted]}>{copy.ratingLabel}</Text>
        </View>

        <Text style={[looks.cardQuote, ink.text]}>{entry.quote}</Text>
        {metric}
        <Attribution align="start" entry={entry} tone={variant} />
      </View>
    </Entrance>
  )
}

function CardGrid({
  columns,
  copy,
  entries,
  shape,
  tone,
  stacked,
  showMetric,
}: CardGridProps) {
  const looks = useLooks(describeLooks)
  const gridLook = pickGridLook(columns, stacked, looks)

  const tileLook = pickGridTileLook(columns, stacked, looks)

  function showCard(entry: TestimonialEntry) {
    return (
      <View key={entry.id} style={tileLook}>
        <TestimonialCard
          copy={copy}
          entrance="none"
          entry={entry}
          layout={shape}
          showMetric={showMetric}
          variant={tone}
        />
      </View>
    )
  }

  return <View style={gridLook}>{entries.map(showCard)}</View>
}

function showLayout(
  { chosen, copy, lead, second, third, tone, variant }: LayoutProps,
  looks: Looks,
): ReactElement {
  switch (variant) {
    case 'centered01':
      return (
        <View style={looks.centeredStack}>
          <SectionHeading align="center" copy={copy} tone={tone} />
          <QuoteFeature align="center" copy={copy} entry={lead} tone={tone} />
          <LogoPlate label={copy.logoLabel} tone={tone} />
        </View>
      )

    case 'centered02':
      return (
        <View style={looks.centeredStack}>
          <SectionHeading align="center" copy={copy} tone={tone} />
          <TestimonialCard copy={copy} entry={lead} variant={tone} />
          <ProgressDots tone={tone} />
        </View>
      )

    case 'centered03':
      return (
        <View style={looks.centeredStack}>
          <SectionHeading align="center" copy={copy} tone={tone} />
          <MetricStrip copy={copy} tone={tone} />
          <QuoteFeature align="center" copy={copy} entry={lead} tone={tone} />
          <TestimonialAction copy={copy} />
        </View>
      )

    case 'leftAligned':
      return (
        <View style={looks.startStack}>
          <SectionHeading align="start" copy={copy} tone={tone} />
          <QuoteFeature align="start" copy={copy} entry={lead} tone={tone} />
          <MetricStrip copy={copy} tone={tone} />
        </View>
      )

    case 'splitImage01':
      return (
        <View style={looks.split}>
          <VisualPanel label={copy.visualLabel} shape="tall" tone={tone} />
          <View style={looks.splitCopy}>
            <SectionHeading align="start" copy={copy} tone={tone} />
            <QuoteFeature align="start" copy={copy} entry={lead} tone={tone} />
          </View>
        </View>
      )

    case 'splitImage02':
      return (
        <View style={looks.split}>
          <View style={looks.splitCopy}>
            <SectionHeading align="start" copy={copy} tone={tone} />
            <QuoteFeature align="start" copy={copy} entry={lead} tone={tone} />
            <LogoPlate label={copy.logoLabel} tone={tone} />
          </View>
          <VisualPanel label={copy.visualLabel} shape="tallAlt" tone={tone} />
        </View>
      )

    case 'splitImage03':
      return (
        <View style={looks.split}>
          <VisualPanel label={copy.visualLabel} shape="tall" tone={tone} />
          <View style={looks.overlayWrap}>
            <View style={looks.overlayCard}>
              <TestimonialCard
                copy={copy}
                entry={lead}
                layout="glass"
                variant={tone}
              />
            </View>
          </View>
        </View>
      )

    case 'abstractImage':
      return (
        <View style={looks.abstract}>
          <View style={looks.abstractShapeOne} />
          <View style={looks.abstractShapeTwo} />
          <View style={looks.abstractContent}>
            <SectionHeading align="center" copy={copy} tone={tone} />
            <TestimonialCard
              copy={copy}
              entry={lead}
              layout="glass"
              variant={tone}
            />
          </View>
        </View>
      )

    case 'glassCards01':
      return (
        <View style={looks.centeredStack}>
          <SectionHeading align="center" copy={copy} tone={tone} />
          <CardGrid
            columns="three"
            copy={copy}
            entries={chosen}
            shape="glass"
            showMetric={false}
            stacked={false}
            tone={tone}
          />
        </View>
      )

    case 'glassCards02':
      return (
        <View style={looks.stack}>
          <SectionHeading align="start" copy={copy} tone={tone} />
          <CardGrid
            columns="two"
            copy={copy}
            entries={[lead, second]}
            shape="glass"
            showMetric={false}
            stacked={false}
            tone={tone}
          />
          <View style={looks.staggerFoot}>
            <TestimonialCard
              copy={copy}
              entry={third}
              layout="glass"
              variant={tone}
            />
          </View>
        </View>
      )

    case 'glassCards03':
      return (
        <View style={looks.centeredStack}>
          <SectionHeading align="center" copy={copy} tone={tone} />
          <CardGrid
            columns="two"
            copy={copy}
            entries={chosen}
            shape="glass"
            showMetric
            stacked={false}
            tone={tone}
          />
          <TestimonialAction copy={copy} />
        </View>
      )

    case 'caseStudyCards':
      return (
        <View style={looks.stack}>
          <SectionHeading align="start" copy={copy} tone={tone} />
          <CardGrid
            columns="two"
            copy={copy}
            entries={chosen}
            shape="outlined"
            showMetric
            stacked={false}
            tone={tone}
          />
          <LogoPlate label={copy.logoLabel} tone={tone} />
        </View>
      )

    case 'standardCard':
      return (
        <View style={looks.centeredStack}>
          <SectionHeading align="center" copy={copy} tone={tone} />
          <TestimonialCard
            copy={copy}
            entry={lead}
            layout="outlined"
            variant={tone}
          />
        </View>
      )

    case 'splitImageCard':
      return (
        <View style={looks.startStack}>
          <SectionHeading align="start" copy={copy} tone={tone} />
          <TestimonialCard
            copy={copy}
            entry={lead}
            layout="outlined"
            showVisual
            variant={tone}
          />
        </View>
      )

    case 'socialCards01':
      return (
        <View style={looks.centeredStack}>
          <SectionHeading align="center" copy={copy} tone={tone} />
          <CardGrid
            columns="three"
            copy={copy}
            entries={chosen}
            shape="social"
            showMetric={false}
            stacked={false}
            tone={tone}
          />
          <LogoPlate label={copy.logoLabel} tone={tone} />
        </View>
      )

    case 'socialCards02':
      return (
        <View style={looks.stack}>
          <SectionHeading align="start" copy={copy} tone={tone} />
          <CardGrid
            columns="two"
            copy={copy}
            entries={chosen}
            shape="social"
            showMetric
            stacked={false}
            tone={tone}
          />
          <TestimonialAction copy={copy} />
        </View>
      )

    case 'socialCards03':
      return (
        <View style={looks.centeredStack}>
          <SectionHeading align="center" copy={copy} tone={tone} />
          <CardGrid
            columns="three"
            copy={copy}
            entries={chosen}
            shape="social"
            showMetric={false}
            stacked
            tone={tone}
          />
          <VisualPanel label={copy.visualLabel} shape="banner" tone={tone} />
        </View>
      )

    case 'additionalCentered01':
      return (
        <View style={looks.centeredStack}>
          <SectionHeading align="center" copy={copy} tone={tone} />
          <QuoteFeature align="center" copy={copy} entry={lead} tone={tone} />
          <RatingPill
            label={copy.ratingLabel}
            rating={lead.rating}
            tone={tone}
          />
          <LogoPlate label={copy.logoLabel} tone={tone} />
        </View>
      )

    case 'additionalCentered02':
      return (
        <View style={looks.centeredStack}>
          <SectionHeading align="center" copy={copy} tone={tone} />
          <VisualPanel label={copy.visualLabel} shape="wide" tone={tone} />
          <QuoteFeature align="center" copy={copy} entry={lead} tone={tone} />
          <ProgressDots tone={tone} />
        </View>
      )

    case 'additionalCentered03':
      return (
        <View style={looks.centeredStack}>
          <SectionHeading align="center" copy={copy} tone={tone} />
          <TestimonialCard
            copy={copy}
            entry={lead}
            layout="soft"
            variant={tone}
          />
          <TestimonialAction copy={copy} />
          <ProgressDots tone={tone} />
        </View>
      )

    case 'additionalLeftAligned':
      return (
        <View style={looks.startStack}>
          <SectionHeading align="start" copy={copy} tone={tone} />
          <QuoteFeature align="start" copy={copy} entry={lead} tone={tone} />
          <VisualPanel label={copy.visualLabel} shape="tile" tone={tone} />
          <MetricStrip copy={copy} tone={tone} />
          <TestimonialAction copy={copy} />
        </View>
      )

    case 'brandedCard':
      return (
        <View style={looks.stack}>
          <SectionHeading align="center" copy={copy} tone={tone} />
          <TestimonialCard
            copy={copy}
            entry={lead}
            layout="outlined"
            variant={tone}
          />
          <LogoPlate label={copy.logoLabel} tone={tone} />
        </View>
      )

    case 'brandedSplitImageCard':
      return (
        <View style={looks.startStack}>
          <SectionHeading align="start" copy={copy} tone={tone} />
          <TestimonialCard
            copy={copy}
            entry={lead}
            layout="outlined"
            showVisual
            variant={tone}
          />
        </View>
      )

    case 'brandedSocialCards01':
      return (
        <View style={looks.centeredStack}>
          <SectionHeading align="center" copy={copy} tone={tone} />
          <CardGrid
            columns="three"
            copy={copy}
            entries={chosen}
            shape="social"
            showMetric={false}
            stacked={false}
            tone={tone}
          />
          <LogoPlate label={copy.logoLabel} tone={tone} />
        </View>
      )

    case 'brandedSocialCards02':
      return (
        <View style={looks.stack}>
          <SectionHeading align="start" copy={copy} tone={tone} />
          <CardGrid
            columns="two"
            copy={copy}
            entries={chosen}
            shape="social"
            showMetric
            stacked={false}
            tone={tone}
          />
          <VisualPanel label={copy.visualLabel} shape="banner" tone={tone} />
        </View>
      )

    case 'brandedSocialCards03':
      return (
        <View style={looks.centeredStack}>
          <SectionHeading align="center" copy={copy} tone={tone} />
          <CardGrid
            columns="three"
            copy={copy}
            entries={chosen}
            shape="social"
            showMetric={false}
            stacked
            tone={tone}
          />
          <ProgressDots tone={tone} />
        </View>
      )
  }
}

export function MarketingTestimonials({
  copy,
  entries,
  layout: variant,
  style,
  entrance = 'rise',
  onPrimaryPress,
}: MarketingTestimonialsProps): ReactElement | null {
  const looks = useLooks(describeLooks)
  const tone = readVariantTone(variant)
  const chosen = selectTestimonials(variant, entries)
  const lead = chosen[0]

  if (lead == null) {
    return null
  }

  const second = chosen[1] ?? lead
  const third = chosen[2] ?? lead
  const content: TestimonialContent = { ...copy, onPrimaryPress }
  const layout = showLayout(
    {
      chosen,
      copy: content,
      lead,
      second,
      third,
      tone,
      variant,
    },
    looks,
  )

  return (
    <Entrance preset={entrance} style={[pickSectionLook(tone, looks), style]}>
      {layout}
    </Entrance>
  )
}

const borderWidth = 1
const fineGap = 2
const glyphSize = 36
const dotSize = 6
const tilePixels = 96
const tallPixels = 220
const bannerPixels = 72
const widePixels = 96

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    section: {
      width: '100%',
      gap: theme.dialogGap,
    },
    sectionPlain: {
      backgroundColor: theme.background,
    },
    sectionBrand: {
      padding: theme.dialogPadding,
      borderRadius: theme.radiusLarge,
      backgroundColor: theme.primary,
    },
    stack: {
      width: '100%',
      gap: theme.dialogGap,
    },
    centeredStack: {
      width: '100%',
      alignItems: 'center',
      gap: theme.dialogGap,
    },
    startStack: {
      width: '100%',
      alignItems: 'flex-start',
      gap: theme.dialogGap,
    },
    heading: {
      gap: theme.captionGap,
    },
    headingCenter: {
      alignItems: 'center',
    },
    headingStart: {
      alignItems: 'flex-start',
    },
    eyebrow: {
      fontSize: theme.labelSize,
      fontWeight: '600',
      textTransform: 'uppercase',
    },
    title: {
      fontSize: theme.pageTitleSize,
      fontWeight: '600',
    },
    titleCenter: {
      textAlign: 'center',
    },
    titleStart: {
      textAlign: 'left',
    },
    supporting: {
      fontSize: theme.labelSize,
    },
    textPlain: {
      color: theme.foreground,
    },
    textBrand: {
      color: theme.primaryForeground,
    },
    mutedPlain: {
      color: theme.mutedForeground,
    },
    mutedBrand: {
      color: theme.primarySoftForeground,
    },
    platePlain: {
      backgroundColor: theme.card,
    },
    plateBrand: {
      backgroundColor: theme.primaryPanel,
    },
    borderPlain: {
      borderWidth,
      borderColor: theme.border,
    },
    borderBrand: {
      borderWidth,
      borderColor: theme.primaryForeground,
    },
    feature: {
      width: '100%',
      gap: theme.actionGap,
    },
    featureCenter: {
      alignItems: 'center',
    },
    featureStart: {
      alignItems: 'flex-start',
    },
    ratingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.actionGap,
    },
    ratingLabel: {
      fontSize: theme.labelSize,
    },
    featureQuote: {
      fontSize: 24,
      fontWeight: '500',
      lineHeight: 32,
      marginVertical: 12,
    },
    quoteCenter: {
      textAlign: 'center',
    },
    quoteStart: {
      textAlign: 'left',
    },
    attribution: {
      gap: fineGap,
    },
    rowCenter: {
      alignItems: 'center',
    },
    rowStart: {
      alignItems: 'flex-start',
    },
    attributionCopy: {
      gap: fineGap,
    },
    personName: {
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    personRole: {
      fontSize: theme.labelSize,
    },
    personCompany: {
      fontSize: theme.labelSize,
    },
    card: {
      gap: theme.actionGap,
      padding: theme.dialogGap,
      borderRadius: theme.radiusLarge,
    },
    cardOutlined: {
      borderWidth,
      borderColor: theme.border,
    },
    cardSoft: {
      backgroundColor: theme.secondary,
    },
    cardGlass: {
      borderWidth,
      borderColor: theme.ring,
      borderRadius: theme.radiusMedium,
    },
    cardSocial: {
      padding: theme.buttonPaddingHorizontal,
      borderRadius: theme.radiusMedium,
    },
    cardQuote: {
      fontSize: theme.labelSize,
      lineHeight: 22,
    },
    visual: {
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.actionGap,
      overflow: 'hidden',
      borderRadius: theme.radiusMedium,
    },
    visualWide: {
      width: '100%',
      height: widePixels,
    },
    visualTall: {
      width: '38%',
      minHeight: tallPixels,
    },
    visualTallAlt: {
      width: '42%',
      minHeight: tallPixels,
    },
    visualTile: {
      width: tilePixels,
      height: tilePixels,
    },
    visualBanner: {
      width: '100%',
      height: bannerPixels,
    },
    visualPlain: {
      backgroundColor: theme.secondary,
    },
    visualBrand: {
      backgroundColor: theme.primaryPanel,
    },
    visualGlyph: {
      width: glyphSize,
      height: glyphSize,
      borderRadius: glyphSize / fineGap,
    },
    visualBase: {
      width: '60%',
      height: theme.switchInset,
      borderRadius: theme.switchInset,
    },
    visualAccentPlain: {
      backgroundColor: theme.ring,
    },
    visualAccentBrand: {
      backgroundColor: theme.primaryForeground,
    },
    visualLabel: {
      fontSize: theme.labelSize,
      textAlign: 'center',
    },
    visualInkPlain: {
      color: theme.secondaryForeground,
    },
    visualInkBrand: {
      color: theme.primaryForeground,
    },
    logoPlate: {
      alignSelf: 'center',
      paddingHorizontal: theme.buttonPaddingHorizontal,
      paddingVertical: theme.buttonPaddingExtraSmall,
      borderRadius: theme.radiusMedium,
    },
    logoLabel: {
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    metricStrip: {
      padding: theme.buttonPaddingHorizontal,
      borderRadius: theme.radiusMedium,
      gap: fineGap,
    },
    metricValue: {
      fontSize: theme.titleSize,
      fontWeight: '600',
    },
    metricCaption: {
      fontSize: theme.labelSize,
    },
    ratingPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.actionGap,
      paddingHorizontal: theme.buttonPaddingHorizontal,
      paddingVertical: theme.buttonPaddingExtraSmall,
      borderRadius: theme.radiusMedium,
    },
    ratingPillLabel: {
      fontSize: theme.labelSize,
    },
    dots: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.actionGap,
    },
    dot: {
      width: dotSize,
      height: dotSize,
      borderRadius: dotSize / fineGap,
      backgroundColor: theme.border,
    },
    dotCurrent: {
      width: dotSize * fineGap,
      height: dotSize,
      borderRadius: dotSize / fineGap,
      backgroundColor: theme.primary,
    },
    dotBrand: {
      backgroundColor: theme.mutedForeground,
    },
    dotCurrentBrand: {
      backgroundColor: theme.primaryForeground,
    },
    split: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'stretch',
      gap: theme.dialogGap,
    },
    splitCopy: {
      flexBasis: 260,
      flexGrow: 1,
      flexShrink: 1,
      gap: theme.dialogGap,
    },
    overlayWrap: {
      flexBasis: 260,
      flexGrow: 1,
      flexShrink: 1,
      justifyContent: 'center',
    },
    overlayCard: {
      marginTop: theme.dialogPadding,
    },
    abstract: {
      width: '100%',
      position: 'relative',
      overflow: 'hidden',
      padding: theme.dialogPadding,
      borderRadius: theme.radiusLarge,
      backgroundColor: theme.secondary,
    },
    abstractShapeOne: {
      position: 'absolute',
      top: -glyphSize,
      end: -glyphSize,
      width: tilePixels * fineGap,
      height: tilePixels * fineGap,
      borderRadius: tilePixels,
      backgroundColor: theme.ring,
      opacity: theme.disabledOpacity,
    },
    abstractShapeTwo: {
      position: 'absolute',
      bottom: -glyphSize,
      start: -glyphSize,
      width: tilePixels,
      height: tilePixels,
      borderRadius: tilePixels / fineGap,
      backgroundColor: theme.ring,
    },
    abstractContent: {
      position: 'relative',
      zIndex: 1,
      gap: theme.dialogGap,
    },
    gridThree: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.actionGap,
    },
    gridTwo: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.actionGap,
    },
    gridStacked: {
      width: '100%',
      gap: theme.actionGap,
    },
    gridTileThree: {
      width: '31%',
      minWidth: 180,
      flexGrow: 1,
    },
    gridTileTwo: {
      width: '48%',
      minWidth: 220,
      flexGrow: 1,
    },
    staggerFoot: {
      width: '60%',
      alignSelf: 'center',
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickToneLooks(tone: TestimonialVariant, looks: Looks) {
  const isBrand = tone === 'brand'

  return {
    text: isBrand ? looks.textBrand : looks.textPlain,
    muted: isBrand ? looks.mutedBrand : looks.mutedPlain,
    plate: isBrand ? looks.plateBrand : looks.platePlain,
    border: isBrand ? looks.borderBrand : looks.borderPlain,
    visualPlate: isBrand ? looks.visualBrand : looks.visualPlain,
    visualAccent: isBrand ? looks.visualAccentBrand : looks.visualAccentPlain,
    visualInk: isBrand ? looks.visualInkBrand : looks.visualInkPlain,
  }
}

function pickStarColor(tone: TestimonialVariant, theme: Theme): string {
  if (tone == 'brand') {
    return theme.primaryForeground
  }

  return theme.foreground
}

function pickSectionLook(tone: TestimonialVariant, looks: Looks) {
  if (tone === 'brand') {
    return [looks.section, looks.sectionBrand]
  }

  return [looks.section, looks.sectionPlain]
}

function pickCardShape(shape: TestimonialCardLayout, looks: Looks) {
  switch (shape) {
    case 'outlined':
      return looks.cardOutlined

    case 'soft':
      return looks.cardSoft

    case 'glass':
      return looks.cardGlass

    case 'social':
      return looks.cardSocial
  }
}

function pickVisualShape(shape: VisualPanelProps['shape'], looks: Looks) {
  switch (shape) {
    case 'wide':
      return looks.visualWide

    case 'tall':
      return looks.visualTall

    case 'tallAlt':
      return looks.visualTallAlt

    case 'tile':
      return looks.visualTile

    case 'banner':
      return looks.visualBanner
  }
}

function pickGridLook(
  columns: CardGridProps['columns'],
  stacked: boolean,
  looks: Looks,
) {
  if (stacked) {
    return looks.gridStacked
  }

  if (columns == 'three') {
    return looks.gridThree
  }

  return looks.gridTwo
}

function pickGridTileLook(
  columns: CardGridProps['columns'],
  stacked: boolean,
  looks: Looks,
) {
  if (stacked) {
    return null
  }

  if (columns == 'three') {
    return looks.gridTileThree
  }

  return looks.gridTileTwo
}

export function readVariantTone(
  variant: TestimonialsLayout,
): TestimonialVariant {
  switch (variant) {
    case 'brandedCard':
    case 'brandedSocialCards01':
    case 'brandedSocialCards02':
    case 'brandedSocialCards03':
    case 'brandedSplitImageCard':
      return 'brand'

    case 'abstractImage':
    case 'additionalCentered01':
    case 'additionalCentered02':
    case 'additionalCentered03':
    case 'additionalLeftAligned':
    case 'caseStudyCards':
    case 'centered01':
    case 'centered02':
    case 'centered03':
    case 'glassCards01':
    case 'glassCards02':
    case 'glassCards03':
    case 'leftAligned':
    case 'socialCards01':
    case 'socialCards02':
    case 'socialCards03':
    case 'splitImage01':
    case 'splitImage02':
    case 'splitImage03':
    case 'splitImageCard':
    case 'standardCard':
      return 'default'
  }
}

export function readTestimonialCount(variant: TestimonialsLayout): number {
  switch (variant) {
    case 'brandedSocialCards01':
    case 'brandedSocialCards03':
    case 'glassCards01':
    case 'glassCards02':
    case 'socialCards01':
    case 'socialCards03':
      return 3

    case 'brandedSocialCards02':
    case 'caseStudyCards':
    case 'glassCards03':
    case 'socialCards02':
      return 2

    case 'abstractImage':
    case 'additionalCentered01':
    case 'additionalCentered02':
    case 'additionalCentered03':
    case 'additionalLeftAligned':
    case 'brandedCard':
    case 'brandedSplitImageCard':
    case 'centered01':
    case 'centered02':
    case 'centered03':
    case 'leftAligned':
    case 'splitImage01':
    case 'splitImage02':
    case 'splitImage03':
    case 'splitImageCard':
    case 'standardCard':
      return 1
  }
}

export function selectTestimonials(
  variant: TestimonialsLayout,
  entries: readonly TestimonialEntry[],
): readonly TestimonialEntry[] {
  const count = readTestimonialCount(variant)

  return entries.slice(0, count)
}

prepareLooks(describeLooks)
