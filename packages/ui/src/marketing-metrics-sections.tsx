import type { ReactElement } from 'react'
import {
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'

import { Button } from './button'
import { Entrance, type EntrancePreset } from './entrance'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

export type MetricsVariant =
  | 'lightGrayCard'
  | 'darkBrandCard'
  | 'simpleActions01'
  | 'simpleActions02'
  | 'imageCards01'
  | 'imageCards02'
  | 'accentLine'
  | 'centeredText'
  | 'minimalCenteredText'
  | 'splitImage01'
  | 'splitImage02'
  | 'accentLineBrand'
  | 'centeredTextBrand'
  | 'minimalCenteredTextBrand'
  | 'splitImage01Brand'
  | 'splitImage02Brand'

export type MetricsArrangement =
  | 'cards'
  | 'actions'
  | 'imageCards'
  | 'accent'
  | 'centered'
  | 'minimal'
  | 'split'

export interface MetricsLayout {
  arrangement: MetricsArrangement
  brand: boolean
  sequence: 1 | 2
}

export interface MetricsDatum {
  id: string
  label: string
  figure: string
  detail: string
}

export interface MetricsCopy {
  eyebrow: string
  headline: string
  supporting: string
  imageLabel: string
  primaryLabel: string
  secondaryLabel: string
  metrics: readonly MetricsDatum[]
}

export interface MarketingMetricsSectionProps {
  copy: MetricsCopy
  variant: MetricsVariant
  entrance?: EntrancePreset
  style?: StyleProp<ViewStyle>
  onPrimaryPress?: () => void
  onSecondaryPress?: () => void
}

interface MetricsTone {
  text: StyleProp<TextStyle>
  muted: StyleProp<TextStyle>
  plate: StyleProp<ViewStyle>
  image: StyleProp<ViewStyle>
}

interface SectionHeadingProps {
  copy: MetricsCopy
  isCentered: boolean
  tone: MetricsTone
}

interface MetricPlateProps {
  datum: MetricsDatum
  tone: MetricsTone
}

interface ImagePanelProps {
  brand: boolean
  label: string
  tone: MetricsTone
}

interface ActionsProps {
  copy: MetricsCopy
  onPrimaryPress?: () => void
  onSecondaryPress?: () => void
  brand: boolean
}

interface ArrangementProps {
  copy: MetricsCopy
  layout: MetricsLayout
  onPrimaryPress?: () => void
  onSecondaryPress?: () => void
}

interface FiguresProps {
  metrics: readonly MetricsDatum[]
  tone: MetricsTone
  withDetail: boolean
}

function SectionHeading({ copy, isCentered, tone }: SectionHeadingProps) {
  const looks = useLooks(describeLooks)
  const alignLook = isCentered ? looks.center : null

  return (
    <View style={[looks.stack, alignLook]}>
      <Text style={[looks.eyebrow, tone.muted]}>{copy.eyebrow}</Text>
      <Text style={[looks.headline, tone.text]}>{copy.headline}</Text>
      <Text style={[looks.supporting, tone.muted]}>{copy.supporting}</Text>
    </View>
  )
}

function MetricPlate({ datum, tone }: MetricPlateProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={[looks.plate, tone.plate]}>
      <Text style={[looks.plateLabel, tone.muted]}>{datum.label}</Text>
      <Text style={[looks.figure, tone.text]}>{datum.figure}</Text>
      <Text style={[looks.detail, tone.muted]}>{datum.detail}</Text>
    </View>
  )
}

function ImagePanel({ brand, label, tone }: ImagePanelProps) {
  const looks = useLooks(describeLooks)
  const barLook = brand ? looks.brandBar : null

  return (
    <View
      accessibilityLabel={label}
      accessibilityRole="image"
      style={[looks.image, tone.image]}
    >
      <View accessible={false} style={[looks.imageBarLong, barLook]} />
      <View accessible={false} style={[looks.imageBarShort, barLook]} />
      <Text style={[looks.imageLabel, tone.muted]}>{label}</Text>
    </View>
  )
}

function Actions({
  brand,
  copy,
  onPrimaryPress,
  onSecondaryPress,
}: ActionsProps) {
  const looks = useLooks(describeLooks)
  const buttonVariant = pickButtonVariant(brand)

  return (
    <View style={looks.actions}>
      <Button
        entrance="none"
        label={copy.primaryLabel}
        variant={buttonVariant}
        {...(onPrimaryPress ? { onPress: onPrimaryPress } : {})}
      />
      <Button
        entrance="none"
        label={copy.secondaryLabel}
        variant="outline"
        {...(onSecondaryPress ? { onPress: onSecondaryPress } : {})}
      />
    </View>
  )
}

function Figures({ metrics, tone, withDetail }: FiguresProps) {
  const looks = useLooks(describeLooks)
  const viewport = useWindowDimensions()
  const isNarrow = viewport.width < phoneWidthLimit
  const stackLook = [looks.figureStack, isNarrow && looks.figureLine]
  const figureLook = [looks.figure, tone.text, isNarrow && looks.figureBeside]

  function showPlainFigure(datum: MetricsDatum) {
    return (
      <View key={datum.id} style={stackLook}>
        <Text style={figureLook}>{datum.figure}</Text>
        <Text style={[looks.plateLabel, tone.muted]}>{datum.label}</Text>
      </View>
    )
  }

  function showDetailedFigure(datum: MetricsDatum) {
    return (
      <View key={datum.id} style={stackLook}>
        <Text style={figureLook}>{datum.figure}</Text>
        <View style={looks.figureWords}>
          <Text style={[looks.plateLabel, tone.muted]}>{datum.label}</Text>
          <Text style={[looks.detail, tone.muted]}>{datum.detail}</Text>
        </View>
      </View>
    )
  }

  const showFigure = withDetail ? showDetailedFigure : showPlainFigure

  return <View style={looks.figureRow}>{metrics.map(showFigure)}</View>
}

function showCards(
  { copy, layout }: ArrangementProps,
  looks: Looks,
): ReactElement {
  const tone = pickTone(layout.brand, looks)

  function showPlate(datum: MetricsDatum) {
    return <MetricPlate key={datum.id} datum={datum} tone={tone} />
  }

  return (
    <View style={looks.stack}>
      <SectionHeading copy={copy} isCentered={false} tone={tone} />

      <View style={looks.plateRow}>{copy.metrics.map(showPlate)}</View>
    </View>
  )
}

function showActions(props: ArrangementProps, looks: Looks): ReactElement {
  const { copy, layout, onPrimaryPress, onSecondaryPress } = props
  const tone = pickTone(layout.brand, looks)
  const arrangeLook = pickActionsLook(layout.sequence, looks)

  return (
    <View style={[looks.stack, arrangeLook]}>
      <SectionHeading copy={copy} isCentered={false} tone={tone} />
      <Actions
        brand={layout.brand}
        copy={copy}
        {...(onPrimaryPress ? { onPrimaryPress } : {})}
        {...(onSecondaryPress ? { onSecondaryPress } : {})}
      />
    </View>
  )
}

function showImageCards(
  { copy, layout }: ArrangementProps,
  looks: Looks,
): ReactElement {
  const tone = pickTone(layout.brand, looks)
  const rowLook = pickRowLook(layout.sequence, looks)

  function showPlate(datum: MetricsDatum) {
    return <MetricPlate key={datum.id} datum={datum} tone={tone} />
  }

  return (
    <View style={[looks.row, rowLook]}>
      <ImagePanel brand={layout.brand} label={copy.imageLabel} tone={tone} />

      <View style={looks.plateColumn}>
        {copy.metrics.slice(0, imageCardCount).map(showPlate)}
      </View>
    </View>
  )
}

function showAccent(props: ArrangementProps, looks: Looks): ReactElement {
  const { copy, layout, onPrimaryPress, onSecondaryPress } = props
  const tone = pickTone(layout.brand, looks)
  const accentLook = pickAccentLook(layout.brand, looks)

  return (
    <View style={looks.stack}>
      <View accessible={false} style={accentLook} />

      <SectionHeading copy={copy} isCentered={false} tone={tone} />

      <Figures metrics={copy.metrics} tone={tone} withDetail />

      <Actions
        brand={layout.brand}
        copy={copy}
        {...(onPrimaryPress ? { onPrimaryPress } : {})}
        {...(onSecondaryPress ? { onSecondaryPress } : {})}
      />
    </View>
  )
}

function showText(
  { copy, layout }: ArrangementProps,
  looks: Looks,
): ReactElement {
  const tone = pickTone(layout.brand, looks)
  const isMinimal = layout.arrangement == 'minimal'

  if (isMinimal) {
    return showMinimalText(copy, tone, looks)
  }

  return showCenteredText(copy, tone, looks)
}

function showCenteredText(
  copy: MetricsCopy,
  tone: MetricsTone,
  looks: Looks,
): ReactElement {
  return (
    <View style={[looks.stack, looks.center]}>
      <Text style={[looks.eyebrow, tone.muted]}>{copy.eyebrow}</Text>
      <Text style={[looks.headline, tone.text]}>{copy.headline}</Text>
      <Text style={[looks.supporting, tone.muted]}>{copy.supporting}</Text>

      <Figures metrics={copy.metrics} tone={tone} withDetail={false} />
    </View>
  )
}

function showMinimalText(
  copy: MetricsCopy,
  tone: MetricsTone,
  looks: Looks,
): ReactElement {
  return (
    <View style={[looks.stack, looks.center]}>
      <Text style={[looks.headline, tone.text]}>{copy.headline}</Text>

      <Figures metrics={copy.metrics} tone={tone} withDetail={false} />
    </View>
  )
}

function showSplit(props: ArrangementProps, looks: Looks): ReactElement {
  const { copy, layout, onPrimaryPress, onSecondaryPress } = props
  const tone = pickTone(layout.brand, looks)
  const rowLook = pickRowLook(layout.sequence, looks)

  return (
    <View style={[looks.row, rowLook]}>
      <ImagePanel brand={layout.brand} label={copy.imageLabel} tone={tone} />

      <View style={looks.grow}>
        <SectionHeading copy={copy} isCentered={false} tone={tone} />

        <Figures
          metrics={copy.metrics.slice(0, splitMetricCount)}
          tone={tone}
          withDetail={false}
        />

        <Actions
          brand={layout.brand}
          copy={copy}
          {...(onPrimaryPress ? { onPrimaryPress } : {})}
          {...(onSecondaryPress ? { onSecondaryPress } : {})}
        />
      </View>
    </View>
  )
}

function showArrangement(props: ArrangementProps, looks: Looks): ReactElement {
  switch (props.layout.arrangement) {
    case 'cards':
      return showCards(props, looks)

    case 'actions':
      return showActions(props, looks)

    case 'imageCards':
      return showImageCards(props, looks)

    case 'accent':
      return showAccent(props, looks)

    case 'centered':
    case 'minimal':
      return showText(props, looks)

    case 'split':
      return showSplit(props, looks)
  }
}

export function MarketingMetricsSection({
  copy,
  entrance = 'rise',
  onPrimaryPress,
  onSecondaryPress,
  style,
  variant,
}: MarketingMetricsSectionProps) {
  const looks = useLooks(describeLooks)
  const layout = readMetricsLayout(variant)
  const surfaceLook = pickSurfaceLook(variant, looks)

  return (
    <Entrance preset={entrance} style={[looks.section, surfaceLook, style]}>
      {showArrangement(
        {
          copy,
          layout,
          ...(onPrimaryPress ? { onPrimaryPress } : {}),
          ...(onSecondaryPress ? { onSecondaryPress } : {}),
        },
        looks,
      )}
    </Entrance>
  )
}

const CENTER_ALIGN = 'center' as const
const accentHeight = 4
const accentWidth = 56
const imageMinHeight = 176
const plateMinWidth = 148
const figureMinWidth = 120
const phoneWidthLimit = 700
const brandMutedOpacity = 0.78
const cardBorderWidth = 1

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    section: {
      width: '100%',
      alignSelf: 'stretch',
      gap: theme.dialogGap,
      padding: theme.dialogPadding,
      borderWidth: cardBorderWidth,
      borderColor: theme.border,
      borderRadius: theme.radiusLarge,
      backgroundColor: theme.card,
    },
    graySurface: {
      backgroundColor: theme.secondary,
    },
    brandSurface: {
      backgroundColor: theme.primary,
      borderColor: theme.transparent,
    },
    stack: {
      width: '100%',
      gap: theme.actionGap,
    },
    center: {
      alignItems: CENTER_ALIGN,
    },
    actionsBelow: {
      alignItems: 'flex-start',
    },
    row: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'stretch',
      gap: theme.dialogGap,
    },
    rowReverse: {
      flexDirection: 'row-reverse',
    },
    grow: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 220,
      gap: theme.actionGap,
    },
    plateRow: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.actionGap,
    },
    plateColumn: {
      flexGrow: 1,
      flexShrink: 1,
      gap: theme.actionGap,
    },
    figureRow: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.dialogGap,
      marginTop: theme.actionGap,
      marginBottom: theme.dialogPadding,
    },
    figureStack: {
      flexGrow: 1,
      flexBasis: 0,
      minWidth: figureMinWidth,
      gap: theme.captionGap,
    },
    figureLine: {
      flexBasis: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.dialogGap,
    },
    figureBeside: {
      width: figureMinWidth,
    },
    figureWords: {
      flexShrink: 1,
      gap: theme.captionGap,
    },
    actions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.actionGap,
    },
    eyebrow: {
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    headline: {
      fontSize: theme.pageTitleSize,
      fontWeight: '600',
    },
    supporting: {
      fontSize: theme.bodySize,
      lineHeight: 24,
    },
    plate: {
      flexGrow: 1,
      flexShrink: 1,
      minWidth: plateMinWidth,
      gap: theme.captionGap,
      padding: theme.dialogGap,
      borderWidth: cardBorderWidth,
      borderRadius: theme.radiusMedium,
    },
    plateLabel: {
      fontSize: theme.labelSize,
    },
    figure: {
      fontSize: 32,
      fontWeight: '600',
    },
    detail: {
      fontSize: theme.labelSize,
    },
    image: {
      flexGrow: 1,
      width: '42%',
      minWidth: plateMinWidth,
      minHeight: imageMinHeight,
      alignItems: CENTER_ALIGN,
      justifyContent: CENTER_ALIGN,
      gap: theme.actionGap,
      padding: theme.dialogGap,
      borderRadius: theme.radiusLarge,
    },
    imageBarLong: {
      width: '80%',
      height: cardBorderWidth,
      borderRadius: cardBorderWidth,
      backgroundColor: theme.primaryInk,
    },
    imageBarShort: {
      width: '52%',
      height: cardBorderWidth,
      borderRadius: cardBorderWidth,
      backgroundColor: theme.primaryInk,
    },
    imageLabel: {
      fontSize: theme.labelSize,
      fontWeight: '500',
      textAlign: CENTER_ALIGN,
    },
    accent: {
      width: accentWidth,
      height: accentHeight,
      borderRadius: accentHeight,
      backgroundColor: theme.primary,
    },
    lightText: {
      color: theme.foreground,
    },
    lightMuted: {
      color: theme.mutedForeground,
    },
    brandText: {
      color: theme.primaryForeground,
    },
    brandMuted: {
      color: theme.primaryForeground,
      opacity: brandMutedOpacity,
    },
    lightPlate: {
      backgroundColor: theme.card,
      borderColor: theme.border,
    },
    brandPlate: {
      backgroundColor: theme.transparent,
      borderColor: theme.primaryForeground,
    },
    lightImage: {
      backgroundColor: theme.secondary,
    },
    brandImage: {
      backgroundColor: theme.transparent,
      borderColor: theme.primaryForeground,
    },
    brandAccent: {
      backgroundColor: theme.primaryForeground,
    },
    brandBar: {
      backgroundColor: theme.primaryForeground,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickTone(brand: boolean, looks: Looks): MetricsTone {
  const isBranded = brand

  if (isBranded) {
    return {
      image: looks.brandImage,
      muted: looks.brandMuted,
      plate: looks.brandPlate,
      text: looks.brandText,
    }
  }

  return {
    image: looks.lightImage,
    muted: looks.lightMuted,
    plate: looks.lightPlate,
    text: looks.lightText,
  }
}

export function readMetricsLayout(variant: MetricsVariant): MetricsLayout {
  switch (variant) {
    case 'lightGrayCard':
      return { arrangement: 'cards', brand: false, sequence: 1 }

    case 'darkBrandCard':
      return { arrangement: 'cards', brand: true, sequence: 1 }

    case 'simpleActions01':
      return { arrangement: 'actions', brand: false, sequence: 1 }

    case 'simpleActions02':
      return { arrangement: 'actions', brand: false, sequence: 2 }

    case 'imageCards01':
      return { arrangement: 'imageCards', brand: false, sequence: 1 }

    case 'imageCards02':
      return { arrangement: 'imageCards', brand: false, sequence: 2 }

    case 'accentLine':
      return { arrangement: 'accent', brand: false, sequence: 1 }

    case 'centeredText':
      return { arrangement: 'centered', brand: false, sequence: 1 }

    case 'minimalCenteredText':
      return { arrangement: 'minimal', brand: false, sequence: 1 }

    case 'splitImage01':
      return { arrangement: 'split', brand: false, sequence: 1 }

    case 'splitImage02':
      return { arrangement: 'split', brand: false, sequence: 2 }

    case 'accentLineBrand':
      return { arrangement: 'accent', brand: true, sequence: 1 }

    case 'centeredTextBrand':
      return { arrangement: 'centered', brand: true, sequence: 1 }

    case 'minimalCenteredTextBrand':
      return { arrangement: 'minimal', brand: true, sequence: 1 }

    case 'splitImage01Brand':
      return { arrangement: 'split', brand: true, sequence: 1 }

    case 'splitImage02Brand':
      return { arrangement: 'split', brand: true, sequence: 2 }
  }
}

function pickSurfaceLook(
  variant: MetricsVariant,
  looks: Looks,
): StyleProp<ViewStyle> {
  const isLightGray = variant == 'lightGrayCard'
  const layout = readMetricsLayout(variant)

  if (isLightGray) {
    return looks.graySurface
  }

  if (layout.brand) {
    return looks.brandSurface
  }

  return null
}

function pickActionsLook(sequence: 1 | 2, looks: Looks): StyleProp<ViewStyle> {
  if (sequence == 2) {
    return looks.actionsBelow
  }

  return null
}

function pickRowLook(sequence: 1 | 2, looks: Looks): StyleProp<ViewStyle> {
  if (sequence == 2) {
    return looks.rowReverse
  }

  return null
}

function pickAccentLook(brand: boolean, looks: Looks): StyleProp<ViewStyle> {
  if (brand) {
    return [looks.accent, looks.brandAccent]
  }

  return looks.accent
}

function pickButtonVariant(brand: boolean): 'primary' | 'secondary' {
  if (brand) {
    return 'secondary'
  }

  return 'primary'
}

const imageCardCount = 2
const splitMetricCount = 2

export const METRICS_VARIANTS: readonly MetricsVariant[] = [
  'lightGrayCard',
  'darkBrandCard',
  'simpleActions01',
  'simpleActions02',
  'imageCards01',
  'imageCards02',
  'accentLine',
  'centeredText',
  'minimalCenteredText',
  'splitImage01',
  'splitImage02',
  'accentLineBrand',
  'centeredTextBrand',
  'minimalCenteredTextBrand',
  'splitImage01Brand',
  'splitImage02Brand',
]

prepareLooks(describeLooks)
