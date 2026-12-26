import { createContext, type ReactElement, useContext } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import { Button } from './button'
import { Entrance, type EntrancePreset } from './entrance'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

export type MarketingCtaDesign =
  | 'simpleCentered'
  | 'simpleLeft'
  | 'simpleLogos01'
  | 'simpleLogos02'
  | 'splitImage01'
  | 'splitImage02'
  | 'splitImage03'
  | 'splitImage04'
  | 'splitImageQuote01'
  | 'splitImageQuote02'
  | 'splitImageQuote03'
  | 'splitImageQuote04'
  | 'iphoneMockup01'
  | 'iphoneMockup02'
  | 'iphoneMockup03'
  | 'iphoneMockup04'
  | 'screenMockup01'
  | 'screenMockup02'
  | 'screenMockup03'
  | 'screenMockup04'
  | 'abstractImages'
  | 'horizontalCard'
  | 'verticalCard'
  | 'centeredBrand'
  | 'leftBrand'
  | 'logosBrand01'
  | 'logosBrand02'
  | 'abstractImagesBrand'
  | 'horizontalCardBrand'
  | 'verticalCardBrand'

export type CtaArrangement =
  | 'simple'
  | 'logos'
  | 'split'
  | 'quote'
  | 'phone'
  | 'screen'
  | 'abstract'
  | 'card'

export type CtaPanelVariant = 'band' | 'frame' | 'stack' | 'tile'

export type CtaMockupVariant =
  | 'callout'
  | 'checklist'
  | 'chart'
  | 'feed'
  | 'dashboard'
  | 'editor'
  | 'table'
  | 'gallery'

export interface MarketingCtaContent {
  eyebrow: string
  headline: string
  body: string
  primaryLabel: string
  secondaryLabel: string
  logos: readonly string[]
  quote: string
  attribution: string
  imageLabel: string
  screenTitle: string
  screenLines: readonly string[]
  metricFigure: string
  metricLabel: string
  footnote: string
}

export interface MarketingCtaSectionsProps {
  content: MarketingCtaContent
  design: MarketingCtaDesign
  entrance?: EntrancePreset
  onPrimaryPress?: () => void
  onSecondaryPress?: () => void
  style?: StyleProp<ViewStyle>
}

interface CtaHandlers {
  onPrimaryPress: (() => void) | undefined
  onSecondaryPress: (() => void) | undefined
}

const CtaHandlersContext = createContext<CtaHandlers>({
  onPrimaryPress: undefined,
  onSecondaryPress: undefined,
})

interface CtaStageProps {
  content: MarketingCtaContent
  design: MarketingCtaDesign
  isBrand: boolean
}

interface CtaCopyProps {
  content: MarketingCtaContent
  isBrand: boolean
  isCentered: boolean
}

interface CtaPanelProps {
  content: MarketingCtaContent
  variant: CtaPanelVariant
}

interface CtaQuoteProps {
  content: MarketingCtaContent
  variant: CtaPanelVariant
}

interface CtaLogoProps {
  label: string
  isBrand: boolean
}

interface ScreenLinesProps {
  lines: readonly string[]
}

interface BrandActionProps {
  label: string
  isPrimary: boolean
  onPress: () => void
}

function showLogo(
  { label, isBrand }: CtaLogoProps,
  looks: Looks,
): ReactElement {
  return (
    <Text
      key={label}
      style={isBrand ? [looks.logo, looks.brandLogo] : looks.logo}
    >
      {label}
    </Text>
  )
}

function ScreenLines({ lines }: ScreenLinesProps): ReactElement {
  const looks = useLooks(describeLooks)

  return (
    <>
      {lines.map(function showScreenLine(line) {
        return (
          <Text key={line} style={looks.screenLine}>
            {line}
          </Text>
        )
      })}
    </>
  )
}

function BrandAction({
  label,
  isPrimary,
  onPress,
}: BrandActionProps): ReactElement {
  const looks = useLooks(describeLooks)

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={isPrimary ? looks.brandButton : looks.brandLink}
    >
      <Text style={isPrimary ? looks.brandButtonLabel : looks.brandLinkLabel}>
        {label}
      </Text>
    </Pressable>
  )
}

function CtaActions({ content, isBrand, isCentered }: CtaCopyProps) {
  const looks = useLooks(describeLooks)
  const handlers = useContext(CtaHandlersContext)
  const actionsLook = isCentered ? looks.actionsCenter : looks.actions

  function handlePrimaryPress() {
    handlers.onPrimaryPress?.()
  }

  function handleSecondaryPress() {
    handlers.onSecondaryPress?.()
  }

  if (isBrand) {
    return (
      <View style={actionsLook}>
        <BrandAction
          isPrimary={true}
          label={content.primaryLabel}
          onPress={handlePrimaryPress}
        />
        <BrandAction
          isPrimary={false}
          label={content.secondaryLabel}
          onPress={handleSecondaryPress}
        />
      </View>
    )
  }

  return (
    <View style={actionsLook}>
      <Button
        entrance="none"
        label={content.primaryLabel}
        onPress={handlePrimaryPress}
        variant="primary"
      />
      <Button
        entrance="none"
        label={content.secondaryLabel}
        onPress={handleSecondaryPress}
        variant="outline"
      />
    </View>
  )
}

function showCopy(
  { content, isBrand, isCentered }: CtaCopyProps,
  looks: Looks,
): ReactElement {
  const wrapLook = isCentered ? looks.copyCenter : looks.copyLeft
  const headlineLook = isCentered ? looks.headlineCenter : looks.headline
  const bodyLook = isCentered ? looks.bodyCenter : looks.body

  return (
    <View style={[looks.copy, wrapLook]}>
      <Text
        style={isBrand ? [looks.eyebrow, looks.brandEyebrow] : looks.eyebrow}
      >
        {content.eyebrow}
      </Text>
      <Text
        accessibilityRole="header"
        style={isBrand ? [headlineLook, looks.brandHeadline] : headlineLook}
      >
        {content.headline}
      </Text>
      <Text style={isBrand ? [bodyLook, looks.brandBody] : bodyLook}>
        {content.body}
      </Text>
      <View style={looks.copyActions}>
        <CtaActions
          content={content}
          isBrand={isBrand}
          isCentered={isCentered}
        />
      </View>
    </View>
  )
}

function showImagePanel(
  { content, variant }: CtaPanelProps,
  looks: Looks,
): ReactElement {
  const panelLook = pickPanelLook(variant, looks)

  if (variant === 'band') {
    return (
      <View style={panelLook}>
        <View style={looks.bandStripeA} />
        <View style={looks.bandStripeB} />
        <View style={looks.panelCaption}>
          <Text style={looks.imageLabel}>{content.imageLabel}</Text>
        </View>
      </View>
    )
  }

  if (variant === 'stack') {
    return (
      <View style={panelLook}>
        <View style={looks.stackTileA} />
        <View style={looks.stackTileB} />
        <View style={looks.panelCaption}>
          <Text style={looks.imageLabel}>{content.imageLabel}</Text>
        </View>
      </View>
    )
  }

  if (variant === 'tile') {
    return (
      <View style={panelLook}>
        <View style={looks.tileChipA} />
        <View style={looks.tileChipB} />
        <View style={looks.tileChipC} />
        <View style={looks.panelCaption}>
          <Text style={looks.imageLabel}>{content.imageLabel}</Text>
        </View>
      </View>
    )
  }

  return (
    <View style={panelLook}>
      <View style={looks.panelInner}>
        <Text style={looks.imageLabel}>{content.imageLabel}</Text>
      </View>
    </View>
  )
}

function showQuote(
  { content, variant }: CtaQuoteProps,
  looks: Looks,
): ReactElement {
  const quoteLook = pickQuoteLook(variant, looks)

  return (
    <View style={[looks.quote, quoteLook]}>
      <View style={looks.quoteAccent} />
      <Text style={looks.quoteText}>{content.quote}</Text>
      <Text style={looks.quoteAttribution}>{content.attribution}</Text>
    </View>
  )
}

function showSimple(
  { content, design, isBrand }: CtaStageProps,
  looks: Looks,
): ReactElement {
  const isCentered = design === 'simpleCentered' || design === 'centeredBrand'
  const wrapLook = isCentered ? looks.simpleCentered : looks.simpleLeft

  return (
    <View style={wrapLook}>
      {showCopy({ content, isBrand, isCentered }, looks)}
    </View>
  )
}

function showLogos(
  { content, design, isBrand }: CtaStageProps,
  looks: Looks,
): ReactElement {
  const isGrid = design === 'simpleLogos02' || design === 'logosBrand02'
  const logoLook = isGrid ? looks.logoGrid : looks.logoRow
  const hasBrandLines = isBrand && isGrid == false

  function showBrandLogo(label: string) {
    return showLogo({ label, isBrand }, looks)
  }

  return (
    <View style={looks.logosWrap}>
      {showCopy({ content, isBrand, isCentered: true }, looks)}
      <View style={[logoLook, hasBrandLines && looks.brandLogoRow]}>
        {hasBrandLines && <View style={looks.brandLogoLines} />}
        {content.logos.map(showBrandLogo)}
      </View>
      <Text
        style={isBrand ? [looks.footnote, looks.brandFootnote] : looks.footnote}
      >
        {content.footnote}
      </Text>
    </View>
  )
}

function showSplit(
  { content, design }: CtaStageProps,
  looks: Looks,
): ReactElement {
  const variant = pickCtaPanelVariant(design)
  const panel = showImagePanel({ content, variant }, looks)
  const isPanelStart = design === 'splitImage02' || design === 'splitImage04'
  const copy = (
    <View style={looks.splitHalf}>
      {showCopy({ content, isBrand: false, isCentered: false }, looks)}
    </View>
  )

  if (variant === 'band') {
    return (
      <View style={looks.splitBand}>
        {panel}
        <View style={looks.bandCopy}>{copy}</View>
      </View>
    )
  }

  if (isPanelStart) {
    return (
      <View style={looks.splitRow}>
        {panel}
        {copy}
      </View>
    )
  }

  return (
    <View style={looks.splitRow}>
      {copy}
      {panel}
    </View>
  )
}

function showQuoteSplit(
  { content, design }: CtaStageProps,
  looks: Looks,
): ReactElement {
  const variant = pickCtaPanelVariant(design)
  const panel = showImagePanel({ content, variant }, looks)
  const quote = showQuote({ content, variant }, looks)
  const isQuoteOverlay =
    design === 'splitImageQuote02' || design === 'splitImageQuote04'
  const copy = showCopy({ content, isBrand: false, isCentered: false }, looks)

  if (isQuoteOverlay) {
    return (
      <View style={looks.quoteOver}>
        <View style={looks.quoteOverPanel}>
          {panel}
          <View style={looks.quoteOverCard}>{quote}</View>
        </View>
        <View style={looks.quoteOverCopy}>{copy}</View>
      </View>
    )
  }

  return (
    <View style={looks.quoteRow}>
      {panel}
      <View style={looks.quoteSide}>
        {quote}
        {copy}
      </View>
    </View>
  )
}

function showPhoneContent(
  {
    content,
    variant,
  }: {
    content: MarketingCtaContent
    variant: CtaMockupVariant
  },
  looks: Looks,
): ReactElement {
  if (variant === 'checklist') {
    return (
      <View style={looks.phoneChecklist}>
        <Text style={looks.phoneTitle}>{content.screenTitle}</Text>
        <ScreenLines lines={content.screenLines} />
      </View>
    )
  }

  if (variant === 'chart') {
    return (
      <View style={looks.phoneChart}>
        <Text style={looks.phoneMetric}>{content.metricFigure}</Text>
        <Text style={looks.phoneMetricLabel}>{content.metricLabel}</Text>
        <View style={looks.phoneBars} />
      </View>
    )
  }

  if (variant === 'feed') {
    return (
      <View style={looks.phoneFeed}>
        <Text style={looks.phoneTitle}>{content.screenTitle}</Text>
        <View style={looks.phoneFeedCard}>
          <Text style={looks.phoneFeedLine}>{content.screenTitle}</Text>
          <Text style={looks.phoneFeedLine}>{content.footnote}</Text>
        </View>
      </View>
    )
  }

  return (
    <View style={looks.phoneCallout}>
      <Text style={looks.phoneTitle}>{content.screenTitle}</Text>
      <Text style={looks.phoneCalloutBody}>{content.metricLabel}</Text>
      <View style={looks.phoneCalloutRule} />
    </View>
  )
}

function showPhone(
  { content, design }: CtaStageProps,
  looks: Looks,
): ReactElement {
  const variant = pickCtaMockupVariant(design)
  const frameLook = pickPhoneFrameLook(variant, looks)
  const isCopyFirst = design === 'iphoneMockup01' || design === 'iphoneMockup03'
  const copy = showCopy({ content, isBrand: false, isCentered: false }, looks)
  const phone = (
    <View style={frameLook}>
      <View style={looks.phoneNotch} />
      <View style={looks.phoneScreen}>
        {showPhoneContent({ content, variant }, looks)}
      </View>
    </View>
  )

  const stage = (
    <View style={looks.mockupStage}>
      {phone}
      <View style={looks.mockupBadge}>
        <Text style={looks.mockupBadgeLabel}>{content.metricFigure}</Text>
      </View>
    </View>
  )

  if (isCopyFirst) {
    return (
      <View style={looks.mockupRowReverse}>
        {copy}
        {stage}
      </View>
    )
  }

  return (
    <View style={looks.mockupRow}>
      {stage}
      {copy}
    </View>
  )
}

function showScreenContent(
  {
    content,
    variant,
  }: {
    content: MarketingCtaContent
    variant: CtaMockupVariant
  },
  looks: Looks,
): ReactElement {
  if (variant === 'editor') {
    return (
      <View style={looks.screenEditor}>
        <Text style={looks.screenTitle}>{content.screenTitle}</Text>
        <View style={looks.screenEditorLine} />
        <View style={looks.screenEditorLineShort} />
        <ScreenLines lines={content.screenLines} />
      </View>
    )
  }

  if (variant === 'table') {
    return (
      <View style={looks.screenTable}>
        <Text style={looks.screenTitle}>{content.screenTitle}</Text>
        <ScreenLines lines={content.screenLines} />
      </View>
    )
  }

  if (variant === 'gallery') {
    return (
      <View style={looks.screenGallery}>
        <View style={looks.galleryTileA} />
        <View style={looks.galleryTileB} />
        <View style={looks.galleryTileC} />
        <Text style={looks.galleryCaption}>{content.imageLabel}</Text>
      </View>
    )
  }

  return (
    <View style={looks.screenDashboard}>
      <View style={looks.screenMetricCard}>
        <Text style={looks.screenMetric}>{content.metricFigure}</Text>
        <Text style={looks.screenMetricLabel}>{content.metricLabel}</Text>
      </View>
      <Text style={looks.screenTitle}>{content.screenTitle}</Text>
      <ScreenLines lines={content.screenLines} />
    </View>
  )
}

function showScreen(
  { content, design }: CtaStageProps,
  looks: Looks,
): ReactElement {
  const variant = pickCtaMockupVariant(design)
  const windowLook = pickScreenWindowLook(variant, looks)
  const isCopyAbove = design === 'screenMockup01' || design === 'screenMockup03'
  const copy = showCopy(
    { content, isBrand: false, isCentered: isCopyAbove },
    looks,
  )
  const windowView = (
    <View style={windowLook}>
      <View style={looks.screenBar}>
        <View style={looks.screenBarDot} />
        <View style={looks.screenBarDot} />
        <View style={looks.screenBarDot} />
      </View>
      <View style={looks.screenBody}>
        {showScreenContent({ content, variant }, looks)}
      </View>
    </View>
  )

  if (isCopyAbove) {
    return (
      <View style={looks.screenStack}>
        {copy}
        {windowView}
      </View>
    )
  }

  return (
    <View style={looks.screenRow}>
      {windowView}
      <View style={looks.screenCopy}>{copy}</View>
    </View>
  )
}

function showAbstract(
  { content, isBrand }: CtaStageProps,
  looks: Looks,
): ReactElement {
  return (
    <View style={looks.abstractWrap}>
      <View style={[looks.abstractCanvas, isBrand && looks.brandCanvas]}>
        {isBrand && <View style={looks.brandPlate} />}
        <View
          style={
            isBrand
              ? [looks.abstractBlobA, looks.brandBlobA]
              : looks.abstractBlobA
          }
        />
        <View
          style={
            isBrand
              ? [looks.abstractBlobB, looks.brandBlobB]
              : looks.abstractBlobB
          }
        />
        <View
          style={
            isBrand ? [looks.abstractBar, looks.brandBar] : looks.abstractBar
          }
        />
        <View
          style={[looks.abstractCaption, isBrand && looks.brandCaptionPlate]}
        >
          <Text
            style={
              isBrand
                ? [looks.imageLabel, looks.brandImageLabel]
                : looks.imageLabel
            }
          >
            {content.imageLabel}
          </Text>
        </View>
      </View>
      {showCopy({ content, isBrand, isCentered: false }, looks)}
    </View>
  )
}

function showCardArt(
  { content, isBrand }: CtaStageProps,
  looks: Looks,
): ReactElement {
  return (
    <View style={isBrand ? [looks.cardArt, looks.brandCardArt] : looks.cardArt}>
      {isBrand && <View style={looks.brandPlate} />}
      <View
        style={isBrand ? [looks.artBlob, looks.brandArtBlob] : looks.artBlob}
      />
      <View style={[looks.artBar, isBrand && looks.brandArtBar]} />
      <Text
        style={
          isBrand
            ? [looks.cardArtCaption, looks.brandCardArtCaption]
            : looks.cardArtCaption
        }
      >
        {content.imageLabel}
      </Text>
    </View>
  )
}

function showCard(
  { content, design, isBrand }: CtaStageProps,
  looks: Looks,
): ReactElement {
  const isVertical = design === 'verticalCard' || design === 'verticalCardBrand'
  const cardLook = isBrand ? [looks.card, looks.brandCard] : looks.card
  const art = showCardArt({ content, design, isBrand }, looks)
  const copy = showCopy({ content, isBrand, isCentered: false }, looks)

  if (isVertical) {
    return (
      <View style={[looks.cardVertical, cardLook]}>
        {isBrand && <View style={looks.brandPlate} />}
        {copy}
        {art}
      </View>
    )
  }

  return (
    <View style={[looks.cardHorizontal, cardLook]}>
      {isBrand && <View style={looks.brandPlate} />}
      {art}
      <View style={looks.cardCopy}>{copy}</View>
    </View>
  )
}

function showStage(
  props: CtaStageProps & { arrangement: CtaArrangement },
  looks: Looks,
) {
  switch (props.arrangement) {
    case 'simple':
      return showSimple(props, looks)

    case 'logos':
      return showLogos(props, looks)

    case 'split':
      return showSplit(props, looks)

    case 'quote':
      return showQuoteSplit(props, looks)

    case 'phone':
      return showPhone(props, looks)

    case 'screen':
      return showScreen(props, looks)

    case 'abstract':
      return showAbstract(props, looks)

    case 'card':
      return showCard(props, looks)
  }
}

export function MarketingCtaSections({
  content,
  design,
  entrance = 'rise',
  onPrimaryPress,
  onSecondaryPress,
  style,
}: MarketingCtaSectionsProps): ReactElement {
  const looks = useLooks(describeLooks)
  const handlers = { onPrimaryPress, onSecondaryPress }
  const isBrand = isBrandCtaDesign(design)
  const arrangement = pickCtaArrangement(design)
  const sectionLook = isBrand
    ? [looks.section, looks.brandSection]
    : looks.section

  return (
    <Entrance preset={entrance} style={[sectionLook, style]}>
      <CtaHandlersContext.Provider value={handlers}>
        {showStage({ arrangement, content, design, isBrand }, looks)}
      </CtaHandlersContext.Provider>
    </Entrance>
  )
}

const SOFT_WORDS_OPACITY = 0.9
const SOFT_LINE_OPACITY = 0.25
const SOFT_PLATE_OPACITY = 0.1

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    section: {
      width: '100%',
      maxWidth: 1080,
      alignSelf: 'stretch',
      padding: 32,
      borderRadius: theme.radiusLarge,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.background,
    },
    brandSection: {
      borderColor: theme.primary,
      backgroundColor: theme.primary,
    },
    // One pixel past every side, so it also covers the border of its parent.
    brandPlate: {
      position: 'absolute',
      top: -1,
      right: -1,
      bottom: -1,
      left: -1,
      borderRadius: theme.radiusLarge,
      backgroundColor: theme.primaryForeground,
      opacity: SOFT_PLATE_OPACITY,
    },
    copy: {
      flexGrow: 1,
      flexShrink: 1,
      gap: 10,
    },
    copyLeft: {
      alignItems: 'flex-start',
    },
    copyCenter: {
      alignItems: 'center',
    },
    copyActions: {
      marginTop: 4,
    },
    eyebrow: {
      color: theme.mutedForeground,
      fontSize: 12,
      fontWeight: '600',
      letterSpacing: 1,
      textTransform: 'uppercase',
    },
    brandEyebrow: {
      color: theme.primaryForeground,
      opacity: SOFT_WORDS_OPACITY,
    },
    headline: {
      color: theme.foreground,
      fontSize: theme.pageTitleSize,
      fontWeight: '600',
      lineHeight: 36,
    },
    headlineCenter: {
      color: theme.foreground,
      fontSize: theme.pageTitleSize,
      fontWeight: '600',
      lineHeight: 36,
      textAlign: 'center',
    },
    brandHeadline: {
      color: theme.primaryForeground,
    },
    body: {
      color: theme.mutedForeground,
      fontSize: 15,
      lineHeight: 22,
    },
    bodyCenter: {
      color: theme.mutedForeground,
      fontSize: 15,
      lineHeight: 22,
      textAlign: 'center',
    },
    brandBody: {
      color: theme.primaryForeground,
      opacity: SOFT_WORDS_OPACITY,
    },
    actions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 10,
    },
    actionsCenter: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: 10,
    },
    brandButton: {
      minHeight: 36,
      paddingHorizontal: 18,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.primaryForeground,
    },
    brandButtonLabel: {
      color: theme.primary,
      fontSize: 14,
      fontWeight: '600',
    },
    brandLink: {
      minHeight: 36,
      paddingHorizontal: 14,
      alignItems: 'center',
      justifyContent: 'center',
    },
    brandLinkLabel: {
      color: theme.primaryForeground,
      fontSize: 14,
      fontWeight: '500',
    },
    simpleCentered: {
      width: '100%',
      maxWidth: 620,
      alignSelf: 'center',
      alignItems: 'center',
      gap: 20,
    },
    simpleLeft: {
      width: '100%',
      maxWidth: 620,
      alignItems: 'flex-start',
      gap: 20,
    },
    logosWrap: {
      width: '100%',
      alignItems: 'center',
      gap: 22,
    },
    logoRow: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 16,
      paddingVertical: 14,
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: theme.border,
    },
    brandLogoRow: {
      borderColor: theme.transparent,
    },
    brandLogoLines: {
      position: 'absolute',
      top: -1,
      right: 0,
      bottom: -1,
      left: 0,
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: theme.primaryForeground,
      opacity: SOFT_LINE_OPACITY,
    },
    logoGrid: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
    },
    logo: {
      color: theme.foreground,
      fontSize: 17,
      fontWeight: '700',
    },
    brandLogo: {
      color: theme.primaryForeground,
    },
    footnote: {
      color: theme.mutedForeground,
      fontSize: 12,
    },
    brandFootnote: {
      color: theme.primaryForeground,
      opacity: SOFT_WORDS_OPACITY,
    },
    splitBand: {
      width: '100%',
      gap: 20,
    },
    splitRow: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: 24,
    },
    splitHalf: {
      width: '46%',
      minWidth: 280,
    },
    bandCopy: {
      width: '100%',
      maxWidth: 640,
      alignSelf: 'center',
    },
    panelFrame: {
      width: '46%',
      minWidth: 280,
      minHeight: 240,
      justifyContent: 'flex-end',
      padding: 16,
      borderRadius: theme.radiusLarge,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.secondary,
      overflow: 'hidden',
    },
    panelBand: {
      width: '100%',
      height: 180,
      justifyContent: 'flex-end',
      padding: 16,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.secondary,
      overflow: 'hidden',
    },
    panelStack: {
      width: '46%',
      minWidth: 280,
      minHeight: 240,
      justifyContent: 'flex-end',
      padding: 16,
      borderRadius: theme.radiusLarge,
      backgroundColor: theme.accent,
      overflow: 'hidden',
    },
    panelTile: {
      width: '46%',
      minWidth: 280,
      minHeight: 240,
      justifyContent: 'flex-end',
      padding: 16,
      borderRadius: theme.radiusLarge,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.background,
      overflow: 'hidden',
    },
    panelInner: {
      alignSelf: 'flex-start',
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.card,
    },
    panelCaption: {
      alignSelf: 'flex-start',
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.card,
    },
    imageLabel: {
      color: theme.foreground,
      fontSize: 13,
      fontWeight: '600',
    },
    brandImageLabel: {
      color: theme.primaryForeground,
    },
    bandStripeA: {
      position: 'absolute',
      top: 24,
      left: -30,
      width: 260,
      height: 90,
      borderRadius: 45,
      backgroundColor: theme.ring,
      opacity: 0.4,
    },
    bandStripeB: {
      position: 'absolute',
      top: 70,
      right: -20,
      width: 220,
      height: 70,
      borderRadius: 35,
      backgroundColor: theme.primary,
      opacity: 0.2,
    },
    stackTileA: {
      position: 'absolute',
      top: 20,
      left: 20,
      width: 120,
      height: 90,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.card,
    },
    stackTileB: {
      position: 'absolute',
      top: 54,
      right: 24,
      width: 150,
      height: 110,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.ring,
      opacity: 0.5,
    },
    tileChipA: {
      position: 'absolute',
      top: 22,
      left: 22,
      width: 84,
      height: 56,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.secondary,
    },
    tileChipB: {
      position: 'absolute',
      top: 46,
      left: 120,
      width: 110,
      height: 70,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.accent,
    },
    tileChipC: {
      position: 'absolute',
      top: 18,
      right: 20,
      width: 70,
      height: 90,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.ring,
      opacity: 0.45,
    },
    quote: {
      gap: 10,
      padding: 18,
      borderRadius: theme.radiusLarge,
      borderLeftWidth: 4,
      borderColor: theme.primary,
      backgroundColor: theme.secondary,
    },
    quoteWide: {
      width: '100%',
      maxWidth: 560,
    },
    quoteCompact: {
      width: '100%',
      maxWidth: 380,
    },
    quoteInset: {
      width: '100%',
      maxWidth: 480,
      marginTop: -60,
      backgroundColor: theme.card,
      boxShadow: theme.panelShadow,
    },
    quoteRibbon: {
      width: '100%',
      maxWidth: 520,
      backgroundColor: theme.accent,
    },
    quoteAccent: {
      width: 32,
      height: 3,
      borderRadius: 2,
      backgroundColor: theme.primary,
    },
    quoteText: {
      color: theme.foreground,
      fontSize: 18,
      fontWeight: '500',
      lineHeight: 25,
    },
    quoteAttribution: {
      color: theme.mutedForeground,
      fontSize: 12,
    },
    quoteRow: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: 24,
    },
    quoteSide: {
      width: '46%',
      minWidth: 280,
      gap: 18,
    },
    quoteOver: {
      width: '100%',
      gap: 24,
    },
    quoteOverPanel: {
      width: '100%',
      alignItems: 'center',
    },
    quoteOverCard: {
      width: '86%',
      marginTop: -70,
    },
    quoteOverCopy: {
      width: '100%',
      maxWidth: 620,
      alignSelf: 'center',
    },
    mockupRow: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: 28,
    },
    mockupRowReverse: {
      width: '100%',
      flexDirection: 'row-reverse',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: 28,
    },
    mockupStage: {
      width: '42%',
      minWidth: 260,
      alignItems: 'center',
    },
    mockupBadge: {
      marginTop: -24,
      marginLeft: 120,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 16,
      backgroundColor: theme.primary,
    },
    mockupBadgeLabel: {
      color: theme.primaryForeground,
      fontSize: 12,
      fontWeight: '700',
    },
    phoneFrameCallout: {
      width: 210,
      height: 330,
      padding: 10,
      borderRadius: 34,
      borderWidth: 6,
      borderColor: theme.foreground,
      backgroundColor: theme.card,
    },
    phoneFrameChecklist: {
      width: 220,
      height: 350,
      padding: 14,
      borderRadius: 26,
      borderWidth: 2,
      borderColor: theme.border,
      backgroundColor: theme.secondary,
    },
    phoneFrameChart: {
      width: 230,
      height: 320,
      padding: 18,
      borderRadius: 40,
      backgroundColor: theme.foreground,
    },
    phoneFrameFeed: {
      width: 200,
      height: 340,
      padding: 12,
      borderRadius: 20,
      borderWidth: 8,
      borderColor: theme.ring,
      backgroundColor: theme.background,
    },
    phoneNotch: {
      width: 60,
      height: 6,
      alignSelf: 'center',
      borderRadius: 3,
      backgroundColor: theme.border,
    },
    phoneScreen: {
      flex: 1,
      marginTop: 10,
      padding: 12,
      borderRadius: 20,
      backgroundColor: theme.background,
    },
    phoneCallout: {
      flex: 1,
      justifyContent: 'flex-end',
      gap: 12,
    },
    phoneCalloutBody: {
      color: theme.mutedForeground,
      fontSize: 13,
      lineHeight: 19,
    },
    phoneCalloutRule: {
      height: 4,
      borderRadius: 2,
      backgroundColor: theme.primary,
    },
    phoneChecklist: {
      gap: 12,
    },
    phoneTitle: {
      color: theme.foreground,
      fontSize: 16,
      fontWeight: '600',
    },
    phoneChart: {
      flex: 1,
      justifyContent: 'center',
      gap: 8,
    },
    phoneMetric: {
      color: theme.foreground,
      fontSize: 42,
      fontWeight: '700',
    },
    phoneMetricLabel: {
      color: theme.mutedForeground,
      fontSize: 13,
    },
    phoneBars: {
      height: 80,
      borderRadius: 12,
      backgroundColor: theme.secondary,
    },
    phoneFeed: {
      flex: 1,
      gap: 12,
    },
    phoneFeedCard: {
      gap: 8,
      padding: 12,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.secondary,
    },
    phoneFeedLine: {
      color: theme.foreground,
      fontSize: 13,
    },
    screenStack: {
      width: '100%',
      gap: 24,
    },
    screenRow: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: 28,
    },
    screenCopy: {
      width: '44%',
      minWidth: 280,
    },
    screenWindowDashboard: {
      width: '52%',
      minWidth: 320,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.card,
      overflow: 'hidden',
    },
    screenWindowEditor: {
      width: '52%',
      minWidth: 320,
      borderRadius: 4,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.background,
      overflow: 'hidden',
    },
    screenWindowTable: {
      width: '52%',
      minWidth: 320,
      borderWidth: 1,
      borderColor: theme.ring,
      backgroundColor: theme.background,
      overflow: 'hidden',
    },
    screenWindowGallery: {
      width: '52%',
      minWidth: 320,
      borderRadius: 20,
      backgroundColor: theme.secondary,
      overflow: 'hidden',
    },
    screenBar: {
      height: 30,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 12,
      borderBottomWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.secondary,
    },
    screenBarDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.ring,
    },
    screenBody: {
      minHeight: 260,
      padding: 16,
    },
    screenDashboard: {
      gap: 10,
    },
    screenMetricCard: {
      gap: 4,
      padding: 14,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.secondary,
    },
    screenMetric: {
      color: theme.foreground,
      fontSize: 30,
      fontWeight: '700',
    },
    screenMetricLabel: {
      color: theme.mutedForeground,
      fontSize: 12,
    },
    screenTitle: {
      color: theme.foreground,
      fontSize: 15,
      fontWeight: '600',
    },
    screenLine: {
      color: theme.mutedForeground,
      fontSize: 13,
      paddingVertical: 7,
      borderBottomWidth: 1,
      borderColor: theme.border,
    },
    screenEditor: {
      gap: 8,
    },
    screenEditorLine: {
      height: 48,
      borderRadius: 6,
      backgroundColor: theme.secondary,
    },
    screenEditorLineShort: {
      height: 24,
      width: '60%',
      borderRadius: 6,
      backgroundColor: theme.secondary,
    },
    screenTable: {
      gap: 6,
    },
    screenGallery: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    galleryTileA: {
      width: '48%',
      height: 100,
      borderRadius: 10,
      backgroundColor: theme.ring,
    },
    galleryTileB: {
      width: '48%',
      height: 100,
      borderRadius: 10,
      backgroundColor: theme.card,
    },
    galleryTileC: {
      width: '100%',
      height: 70,
      borderRadius: 10,
      backgroundColor: theme.primary,
      opacity: 0.7,
    },
    galleryCaption: {
      width: '100%',
      color: theme.mutedForeground,
      fontSize: 12,
    },
    abstractWrap: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: 28,
    },
    abstractCanvas: {
      width: '46%',
      minWidth: 280,
      minHeight: 260,
      borderRadius: theme.radiusLarge,
      backgroundColor: theme.secondary,
      overflow: 'hidden',
    },
    abstractBlobA: {
      position: 'absolute',
      top: -40,
      left: -30,
      width: 220,
      height: 220,
      borderRadius: 110,
      backgroundColor: theme.ring,
    },
    abstractBlobB: {
      position: 'absolute',
      bottom: -50,
      right: -40,
      width: 240,
      height: 240,
      borderRadius: 120,
      backgroundColor: theme.primary,
      opacity: 0.35,
    },
    abstractBar: {
      position: 'absolute',
      top: 110,
      left: 60,
      width: 200,
      height: 36,
      borderRadius: 18,
      backgroundColor: theme.card,
    },
    brandCanvas: {
      backgroundColor: theme.transparent,
    },
    brandBlobA: {
      backgroundColor: theme.primaryForeground,
      opacity: 0.2,
    },
    brandBlobB: {
      backgroundColor: theme.primaryForeground,
      opacity: 0.35,
    },
    brandBar: {
      backgroundColor: theme.primaryForeground,
    },
    abstractCaption: {
      position: 'absolute',
      left: 16,
      bottom: 16,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.card,
    },
    brandCaptionPlate: {
      backgroundColor: theme.primary,
    },
    card: {
      width: '100%',
      padding: 22,
      borderRadius: theme.radiusLarge,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.card,
    },
    brandCard: {
      borderColor: theme.transparent,
      backgroundColor: theme.transparent,
    },
    cardHorizontal: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: 24,
    },
    cardVertical: {
      width: '100%',
      gap: 20,
    },
    cardCopy: {
      width: '54%',
      minWidth: 260,
    },
    cardArt: {
      width: '42%',
      minWidth: 240,
      minHeight: 200,
      justifyContent: 'flex-end',
      padding: 16,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.secondary,
      overflow: 'hidden',
    },
    brandCardArt: {
      backgroundColor: theme.transparent,
    },
    artBlob: {
      position: 'absolute',
      top: -30,
      right: -20,
      width: 150,
      height: 150,
      borderRadius: 75,
      backgroundColor: theme.ring,
    },
    brandArtBlob: {
      backgroundColor: theme.primaryForeground,
      opacity: 0.35,
    },
    artBar: {
      position: 'absolute',
      top: 70,
      left: 24,
      width: 110,
      height: 26,
      borderRadius: 13,
      backgroundColor: theme.card,
    },
    brandArtBar: {
      backgroundColor: theme.primaryForeground,
    },
    cardArtCaption: {
      color: theme.foreground,
      fontSize: 12,
      fontWeight: '600',
    },
    brandCardArtCaption: {
      color: theme.primaryForeground,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

export function isBrandCtaDesign(design: MarketingCtaDesign): boolean {
  return BRAND_DESIGNS.includes(design)
}

export function pickCtaArrangement(design: MarketingCtaDesign): CtaArrangement {
  return ARRANGEMENT_BY_DESIGN[design]
}

export function pickCtaPanelVariant(
  design: MarketingCtaDesign,
): CtaPanelVariant {
  return PANEL_BY_DESIGN[design]
}

export function pickCtaMockupVariant(
  design: MarketingCtaDesign,
): CtaMockupVariant {
  return MOCKUP_BY_DESIGN[design]
}

function pickPanelLook(variant: CtaPanelVariant, looks: Looks) {
  switch (variant) {
    case 'band':
      return looks.panelBand

    case 'frame':
      return looks.panelFrame

    case 'stack':
      return looks.panelStack

    case 'tile':
      return looks.panelTile
  }
}

function pickQuoteLook(variant: CtaPanelVariant, looks: Looks) {
  switch (variant) {
    case 'band':
      return looks.quoteRibbon

    case 'frame':
      return looks.quoteWide

    case 'stack':
      return looks.quoteInset

    case 'tile':
      return looks.quoteCompact
  }
}

function pickPhoneFrameLook(variant: CtaMockupVariant, looks: Looks) {
  switch (variant) {
    case 'callout':
      return looks.phoneFrameCallout

    case 'checklist':
      return looks.phoneFrameChecklist

    case 'chart':
      return looks.phoneFrameChart

    case 'feed':
      return looks.phoneFrameFeed

    case 'dashboard':
    case 'editor':
    case 'table':
    case 'gallery':
      return looks.phoneFrameCallout
  }
}

function pickScreenWindowLook(variant: CtaMockupVariant, looks: Looks) {
  switch (variant) {
    case 'dashboard':
      return looks.screenWindowDashboard

    case 'editor':
      return looks.screenWindowEditor

    case 'table':
      return looks.screenWindowTable

    case 'gallery':
      return looks.screenWindowGallery

    case 'callout':
    case 'checklist':
    case 'chart':
    case 'feed':
      return looks.screenWindowDashboard
  }
}

const BRAND_DESIGNS: readonly MarketingCtaDesign[] = [
  'centeredBrand',
  'leftBrand',
  'logosBrand01',
  'logosBrand02',
  'abstractImagesBrand',
  'horizontalCardBrand',
  'verticalCardBrand',
]

const ARRANGEMENT_BY_DESIGN: Readonly<
  Record<MarketingCtaDesign, CtaArrangement>
> = {
  simpleCentered: 'simple',
  simpleLeft: 'simple',
  simpleLogos01: 'logos',
  simpleLogos02: 'logos',
  splitImage01: 'split',
  splitImage02: 'split',
  splitImage03: 'split',
  splitImage04: 'split',
  splitImageQuote01: 'quote',
  splitImageQuote02: 'quote',
  splitImageQuote03: 'quote',
  splitImageQuote04: 'quote',
  iphoneMockup01: 'phone',
  iphoneMockup02: 'phone',
  iphoneMockup03: 'phone',
  iphoneMockup04: 'phone',
  screenMockup01: 'screen',
  screenMockup02: 'screen',
  screenMockup03: 'screen',
  screenMockup04: 'screen',
  abstractImages: 'abstract',
  horizontalCard: 'card',
  verticalCard: 'card',
  centeredBrand: 'simple',
  leftBrand: 'simple',
  logosBrand01: 'logos',
  logosBrand02: 'logos',
  abstractImagesBrand: 'abstract',
  horizontalCardBrand: 'card',
  verticalCardBrand: 'card',
}

const PANEL_BY_DESIGN: Readonly<Record<MarketingCtaDesign, CtaPanelVariant>> = {
  simpleCentered: 'frame',
  simpleLeft: 'frame',
  simpleLogos01: 'frame',
  simpleLogos02: 'frame',
  splitImage01: 'band',
  splitImage02: 'frame',
  splitImage03: 'stack',
  splitImage04: 'tile',
  splitImageQuote01: 'band',
  splitImageQuote02: 'frame',
  splitImageQuote03: 'stack',
  splitImageQuote04: 'tile',
  iphoneMockup01: 'frame',
  iphoneMockup02: 'frame',
  iphoneMockup03: 'frame',
  iphoneMockup04: 'frame',
  screenMockup01: 'frame',
  screenMockup02: 'frame',
  screenMockup03: 'frame',
  screenMockup04: 'frame',
  abstractImages: 'frame',
  horizontalCard: 'frame',
  verticalCard: 'frame',
  centeredBrand: 'frame',
  leftBrand: 'frame',
  logosBrand01: 'frame',
  logosBrand02: 'frame',
  abstractImagesBrand: 'frame',
  horizontalCardBrand: 'frame',
  verticalCardBrand: 'frame',
}

const MOCKUP_BY_DESIGN: Readonly<Record<MarketingCtaDesign, CtaMockupVariant>> =
  {
    simpleCentered: 'dashboard',
    simpleLeft: 'dashboard',
    simpleLogos01: 'dashboard',
    simpleLogos02: 'dashboard',
    splitImage01: 'dashboard',
    splitImage02: 'dashboard',
    splitImage03: 'dashboard',
    splitImage04: 'dashboard',
    splitImageQuote01: 'dashboard',
    splitImageQuote02: 'dashboard',
    splitImageQuote03: 'dashboard',
    splitImageQuote04: 'dashboard',
    iphoneMockup01: 'callout',
    iphoneMockup02: 'checklist',
    iphoneMockup03: 'chart',
    iphoneMockup04: 'feed',
    screenMockup01: 'dashboard',
    screenMockup02: 'editor',
    screenMockup03: 'table',
    screenMockup04: 'gallery',
    abstractImages: 'dashboard',
    horizontalCard: 'dashboard',
    verticalCard: 'dashboard',
    centeredBrand: 'dashboard',
    leftBrand: 'dashboard',
    logosBrand01: 'dashboard',
    logosBrand02: 'dashboard',
    abstractImagesBrand: 'dashboard',
    horizontalCardBrand: 'dashboard',
    verticalCardBrand: 'dashboard',
  }

prepareLooks(describeLooks)
