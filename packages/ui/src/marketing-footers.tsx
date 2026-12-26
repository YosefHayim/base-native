import type { ReactNode } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import { Button, type ButtonVariant } from './button'
import { Entrance, type EntrancePreset } from './entrance'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

export type MarketingFooterSize = 'large' | 'small'
export type MarketingFooterVariant = 'default' | 'brand'
export type MarketingFooterShape =
  | 'columns'
  | 'newsletterTop'
  | 'newsletterSide'
  | 'stacked'
  | 'centered'
  | 'split'
  | 'compact'
  | 'compactSplit'
  | 'compactCenter'
  | 'compactStack'
export type MarketingFooterFeature =
  'none' | 'newsletter' | 'social' | 'status' | 'language' | 'quote' | 'contact'
export type MarketingFooterLayout =
  | `large-${LargeFooterNumber}`
  | `small-${SmallFooterNumber}`
  | `largeBranded-${LargeFooterNumber}`
  | `smallBranded-${SmallFooterNumber}`

type LargeFooterNumber =
  | '01'
  | '02'
  | '03'
  | '04'
  | '05'
  | '06'
  | '07'
  | '08'
  | '09'
  | '10'
  | '11'
  | '12'
  | '13'
  | '14'
  | '15'
  | '16'
type SmallFooterNumber = '01' | '02' | '03' | '04'

export interface FooterDesign {
  variant: MarketingFooterLayout
  size: MarketingFooterSize
  tone: MarketingFooterVariant
  shape: MarketingFooterShape
  groupCount: number
  feature: MarketingFooterFeature
  showCaption: boolean
  showLegal: boolean
  accentRule: boolean
}

export interface FooterLink {
  id: string
  label: string
}

export interface FooterLinkGroup {
  id: string
  title: string
  links: readonly FooterLink[]
}

export interface MarketingFooterCopy {
  brandName: string
  brandCaption: string
  intro: string
  newsletterTitle: string
  newsletterNote: string
  emailPlaceholder: string
  subscribeLabel: string
  socialLinks: readonly string[]
  statusLabel: string
  languageLabel: string
  regionLabel: string
  contactLabel: string
  quote: string
  quoteAuthor: string
  groups: readonly FooterLinkGroup[]
  legalLinks: readonly string[]
  secondaryLinks: readonly string[]
  backToTopLabel: string
}

interface MarketingFooterProps {
  copy: MarketingFooterCopy
  layout: MarketingFooterLayout
  entrance?: EntrancePreset
  style?: StyleProp<ViewStyle>
  onLinkPress?: (label: string) => void
  onSubscribePress?: () => void
}

interface FooterBrandProps {
  brandName: string
  caption: string | null
  variant: MarketingFooterVariant
  centered: boolean
  style?: StyleProp<ViewStyle>
}

interface FooterLinksProps {
  groups: readonly FooterLinkGroup[]
  count: number
  variant: MarketingFooterVariant
  layout: 'row' | 'stack'
  style?: StyleProp<ViewStyle>
  onLinkPress?: (label: string) => void
}

interface FooterNewsletterProps {
  title: string
  description: string
  placeholder: string
  actionLabel: string
  variant: MarketingFooterVariant
  style?: StyleProp<ViewStyle>
  onSubscribePress?: () => void
}

interface FooterFeatureProps {
  feature: MarketingFooterFeature
  copy: MarketingFooterCopy
  variant: MarketingFooterVariant
  style?: StyleProp<ViewStyle>
  onLinkPress?: (label: string) => void
  onSubscribePress?: () => void
}

interface FooterMetaProps {
  legalLinks: readonly string[]
  backToTopLabel: string
  variant: MarketingFooterVariant
  layout: 'row' | 'stack'
  style?: StyleProp<ViewStyle>
  onLinkPress?: (label: string) => void
}

interface FooterInk {
  surface: string
  panel: string
  panelLine: string
  field: string
  foreground: string
  muted: string
  line: string
  lineOpacity: number
  accent: string
  accentRuleOpacity: number
}

interface FooterBodyProps {
  copy: MarketingFooterCopy
  design: FooterDesign
  smallLinks: readonly string[]
}

interface LargeBodyProps extends FooterBodyProps {
  onLinkPress?: (label: string) => void
  onSubscribePress?: () => void
}

interface SmallBodyProps extends FooterBodyProps {
  onLinkPress?: (label: string) => void
}

interface LabelLineProps {
  label: string
  ink: FooterInk
  onPress?: () => void
}

export function MarketingFooterBrand({
  brandName,
  caption,
  variant,
  centered: isCentered,
  style,
}: FooterBrandProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const ink = pickToneInk(variant, theme)

  return (
    <View style={[isCentered ? looks.brandCenter : looks.brandBlock, style]}>
      <View style={looks.brandLine}>
        <View style={[looks.mark, { backgroundColor: ink.accent }]} />
        <Text style={[looks.brandName, { color: ink.foreground }]}>
          {brandName}
        </Text>
      </View>

      {caption == null ? null : (
        <Text style={[looks.caption, { color: ink.muted }]}>{caption}</Text>
      )}
    </View>
  )
}

export function MarketingFooterLinks({
  groups,
  count,
  variant,
  layout,
  style,
  onLinkPress,
}: FooterLinksProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const ink = pickToneInk(variant, theme)
  const shownGroups = groups.slice(0, count)

  function handleLinkPress(label: string) {
    const isMissing = onLinkPress == null

    if (isMissing) {
      return
    }

    onLinkPress(label)
  }

  function showLink(link: FooterLink) {
    return (
      <Pressable
        accessibilityRole="link"
        key={link.id}
        style={looks.linkHit}
        onPress={function pressLink() {
          handleLinkPress(link.label)
        }}
      >
        <Text style={[looks.link, { color: ink.muted }]}>{link.label}</Text>
      </Pressable>
    )
  }

  function showGroup(group: FooterLinkGroup) {
    return (
      <View key={group.id} style={looks.group}>
        <Text style={[looks.groupTitle, { color: ink.foreground }]}>
          {group.title}
        </Text>
        {group.links.map(showLink)}
      </View>
    )
  }

  return (
    <View style={[layout == 'stack' ? looks.linkStack : looks.columns, style]}>
      {shownGroups.map(showGroup)}
    </View>
  )
}

export function MarketingFooterNewsletter({
  title,
  description,
  placeholder,
  actionLabel,
  variant,
  style,
  onSubscribePress,
}: FooterNewsletterProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const ink = pickToneInk(variant, theme)

  return (
    <View
      style={[
        looks.feature,
        { backgroundColor: ink.panel, borderColor: ink.panelLine },
        style,
      ]}
    >
      <Text style={[looks.featureTitle, { color: ink.foreground }]}>
        {title}
      </Text>
      <Text style={[looks.caption, { color: ink.muted }]}>{description}</Text>
      <View style={looks.newsletterLine}>
        <View
          style={[
            looks.email,
            { backgroundColor: ink.field, borderColor: ink.panelLine },
          ]}
        >
          <Text style={[looks.emailWords, { color: ink.muted }]}>
            {placeholder}
          </Text>
        </View>
        <Button
          entrance="none"
          label={actionLabel}
          size="sm"
          variant={pickSubscribeVariant(variant)}
          {...(onSubscribePress ? { onPress: onSubscribePress } : {})}
        />
      </View>
    </View>
  )
}

export function MarketingFooterFeature({
  feature,
  copy,
  variant,
  style,
  onLinkPress,
  onSubscribePress,
}: FooterFeatureProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const ink = pickToneInk(variant, theme)

  function handleLinkPress(label: string) {
    const isMissing = onLinkPress == null

    if (isMissing) {
      return
    }

    onLinkPress(label)
  }

  switch (feature) {
    case 'newsletter':
      return (
        <MarketingFooterNewsletter
          actionLabel={copy.subscribeLabel}
          description={copy.newsletterNote}
          placeholder={copy.emailPlaceholder}
          title={copy.newsletterTitle}
          variant={variant}
          style={style}
          {...(onSubscribePress ? { onSubscribePress } : {})}
        />
      )

    case 'social':
      return (
        <View style={[looks.pillRow, style]}>
          {copy.socialLinks.map(function showSocial(label) {
            return (
              <Pressable
                accessibilityRole="link"
                key={label}
                style={[
                  looks.pill,
                  { backgroundColor: ink.panel, borderColor: ink.panelLine },
                ]}
                onPress={function pressSocial() {
                  handleLinkPress(label)
                }}
              >
                <Text style={[looks.pillText, { color: ink.foreground }]}>
                  {label}
                </Text>
              </Pressable>
            )
          })}
        </View>
      )

    case 'status':
      return (
        <View style={[looks.statusLine, style]}>
          <View style={[looks.statusDot, { backgroundColor: ink.accent }]} />
          <Text style={[looks.statusText, { color: ink.foreground }]}>
            {copy.statusLabel}
          </Text>
          <Text style={[looks.caption, looks.statusNote, { color: ink.muted }]}>
            {copy.intro}
          </Text>
        </View>
      )

    case 'language':
      return (
        <View style={[looks.pillRow, style]}>
          <Text style={[looks.pillText, { color: ink.muted }]}>
            {copy.regionLabel}
          </Text>
          <Pressable
            accessibilityRole="link"
            style={[
              looks.pill,
              { backgroundColor: ink.panel, borderColor: ink.panelLine },
            ]}
            onPress={function pressLanguage() {
              handleLinkPress(copy.languageLabel)
            }}
          >
            <Text style={[looks.pillText, { color: ink.foreground }]}>
              {copy.languageLabel}
            </Text>
          </Pressable>
        </View>
      )

    case 'quote':
      return (
        <View
          style={[
            looks.feature,
            { backgroundColor: ink.panel, borderColor: ink.panelLine },
            style,
          ]}
        >
          <Text style={[looks.quote, { color: ink.foreground }]}>
            {copy.quote}
          </Text>
          <Text style={[looks.caption, { color: ink.muted }]}>
            {copy.quoteAuthor}
          </Text>
        </View>
      )

    case 'contact':
      return (
        <View
          style={[
            looks.feature,
            { backgroundColor: ink.panel, borderColor: ink.panelLine },
            style,
          ]}
        >
          <Text style={[looks.caption, { color: ink.muted }]}>
            {copy.intro}
          </Text>
          <Button
            entrance="none"
            label={copy.contactLabel}
            size="sm"
            variant="outline"
            onPress={function pressContact() {
              handleLinkPress(copy.contactLabel)
            }}
          />
        </View>
      )

    case 'none':
      return null
  }
}

export function MarketingFooterMeta({
  legalLinks,
  backToTopLabel,
  variant,
  layout,
  style,
  onLinkPress,
}: FooterMetaProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const ink = pickToneInk(variant, theme)

  function handleLinkPress(label: string) {
    const isMissing = onLinkPress == null

    if (isMissing) {
      return
    }

    onLinkPress(label)
  }

  function showLegalLink(label: string) {
    return (
      <LabelLine
        key={label}
        label={label}
        ink={ink}
        onPress={function pressLegal() {
          handleLinkPress(label)
        }}
      />
    )
  }

  return (
    <View style={[layout == 'stack' ? looks.metaStack : looks.meta, style]}>
      <View
        style={[
          looks.metaLine,
          { backgroundColor: ink.line, opacity: ink.lineOpacity },
        ]}
      />
      <View style={looks.pillRow}>{legalLinks.map(showLegalLink)}</View>
      <LabelLine
        label={backToTopLabel}
        ink={ink}
        onPress={function pressBackToTop() {
          handleLinkPress(backToTopLabel)
        }}
      />
    </View>
  )
}

function LabelLine({ label, ink, onPress }: LabelLineProps) {
  const looks = useLooks(describeLooks)

  return (
    <Pressable accessibilityRole="link" style={looks.linkHit} onPress={onPress}>
      <Text style={[looks.link, { color: ink.muted }]}>{label}</Text>
    </Pressable>
  )
}

export function MarketingFooter({
  copy,
  layout,
  entrance = 'rise',
  style,
  onLinkPress,
  onSubscribePress,
}: MarketingFooterProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const design = pickFooterDesign(layout)
  const ink = pickToneInk(design.tone, theme)
  const rootLook = pickRootLook(design, looks)
  const isSmall = design.size == 'small'
  const body: FooterBodyProps = {
    copy,
    design,
    smallLinks: copy.secondaryLinks,
  }

  return (
    <Entrance preset={entrance} style={looks.frame}>
      <View style={[rootLook, { backgroundColor: ink.surface }, style]}>
        {design.accentRule && (
          <View
            style={[
              looks.accentRule,
              { backgroundColor: ink.accent, opacity: ink.accentRuleOpacity },
            ]}
          />
        )}

        <View style={pickInnerLook(design.shape, looks)}>
          {isSmall
            ? renderSmallBody(
                {
                  ...body,
                  ...(onLinkPress ? { onLinkPress } : {}),
                },
                looks,
                theme,
              )
            : renderLargeBody(
                {
                  ...body,
                  ...(onLinkPress ? { onLinkPress } : {}),
                  ...(onSubscribePress ? { onSubscribePress } : {}),
                },
                looks,
                theme,
              )}
        </View>
      </View>
    </Entrance>
  )
}

const ACCENT_RULE_HEIGHT = 2
const GROUP_BASIS = 140
const LINE_WIDTH = 1
const MARK_RADIUS = 4
const NEWSLETTER_MIN_WIDTH = 160
const STATUS_DOT = 6
const TEXT_LINE_HEIGHT = 20

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    frame: {
      width: '100%',
      alignSelf: 'stretch',
    },
    rootLarge: {
      width: '100%',
      padding: theme.dialogPadding,
      gap: theme.dialogGap,
      borderRadius: theme.radiusLarge,
      backgroundColor: theme.secondary,
    },
    rootSmall: {
      width: '100%',
      padding: theme.buttonPaddingHorizontal,
      gap: theme.actionGap,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.secondary,
    },
    rootWithAccentRule: {
      overflow: 'hidden',
    },
    accentRule: {
      position: 'absolute',
      top: 0,
      right: 0,
      left: 0,
      height: ACCENT_RULE_HEIGHT,
    },
    inner: {
      width: '100%',
      gap: theme.dialogGap,
    },
    innerCompact: {
      width: '100%',
      gap: theme.actionGap,
    },
    innerCenter: {
      width: '100%',
      alignItems: 'center',
      gap: theme.dialogGap,
    },
    header: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: theme.dialogGap,
    },
    headerCenter: {
      width: '100%',
      alignItems: 'center',
      gap: theme.actionGap,
    },
    brandBlock: {
      gap: theme.captionGap,
    },
    brandCenter: {
      alignItems: 'center',
      gap: theme.captionGap,
    },
    brandLine: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.actionGap,
    },
    mark: {
      width: theme.switchHeight,
      height: theme.switchHeight,
      borderRadius: MARK_RADIUS,
    },
    brandName: {
      fontSize: theme.titleSize,
      fontWeight: '600',
    },
    caption: {
      fontSize: theme.labelSize,
      lineHeight: TEXT_LINE_HEIGHT,
    },
    intro: {
      maxWidth: NEWSLETTER_MIN_WIDTH * 2,
      flexShrink: 1,
      fontSize: theme.labelSize,
      lineHeight: TEXT_LINE_HEIGHT,
    },
    columns: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.dialogGap,
    },
    linkStack: {
      width: '100%',
      gap: theme.actionGap,
    },
    group: {
      flexGrow: 1,
      flexBasis: GROUP_BASIS,
      gap: theme.captionGap,
    },
    groupTitle: {
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    linkHit: {
      alignSelf: 'flex-start',
      paddingVertical: theme.switchInset,
    },
    link: {
      fontSize: theme.labelSize,
    },
    feature: {
      width: '100%',
      padding: theme.buttonPaddingHorizontal,
      gap: theme.captionGap,
      borderWidth: LINE_WIDTH,
      borderRadius: theme.radiusMedium,
    },
    featureTitle: {
      fontSize: theme.titleSize,
      fontWeight: '500',
    },
    newsletterLine: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: theme.actionGap,
    },
    email: {
      flexGrow: 1,
      minWidth: NEWSLETTER_MIN_WIDTH,
      height: theme.controlHeight,
      justifyContent: 'center',
      paddingHorizontal: theme.fieldPaddingHorizontal,
      borderWidth: LINE_WIDTH,
      borderRadius: theme.radiusMedium,
    },
    emailWords: {
      fontSize: theme.labelSize,
    },
    pillRow: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: theme.actionGap,
    },
    pill: {
      paddingHorizontal: theme.buttonPaddingSmall,
      paddingVertical: theme.switchInset,
      borderWidth: LINE_WIDTH,
      borderRadius: theme.radiusMedium,
    },
    pillText: {
      fontSize: theme.labelSize,
    },
    statusLine: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: theme.actionGap,
    },
    statusDot: {
      width: STATUS_DOT,
      height: STATUS_DOT,
      borderRadius: STATUS_DOT / 2,
    },
    statusNote: {
      flexShrink: 1,
    },
    statusText: {
      flexShrink: 1,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    quote: {
      fontSize: theme.bodySize,
      fontStyle: 'italic',
    },
    meta: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: theme.actionGap,
      paddingTop: theme.buttonPaddingHorizontal + LINE_WIDTH,
    },
    metaStack: {
      width: '100%',
      gap: theme.captionGap,
      paddingTop: theme.buttonPaddingHorizontal + LINE_WIDTH,
    },
    metaLine: {
      position: 'absolute',
      top: 0,
      right: 0,
      left: 0,
      height: LINE_WIDTH,
    },
    smallLinkRow: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.dialogGap,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

export function pickToneInk(
  tone: MarketingFooterVariant,
  theme: Theme,
): FooterInk {
  const isBranded = tone == 'brand'

  if (isBranded) {
    return {
      surface: theme.primary,
      panel: theme.primaryPanel,
      panelLine: theme.primaryPanel,
      field: theme.primary,
      foreground: theme.primaryForeground,
      muted: theme.primarySoftForeground,
      line: theme.primaryForeground,
      lineOpacity: 0.25,
      accent: theme.primaryForeground,
      accentRuleOpacity: 0.5,
    }
  }

  return {
    surface: theme.secondary,
    panel: theme.background,
    panelLine: theme.border,
    field: theme.background,
    foreground: theme.foreground,
    muted: theme.mutedForeground,
    line: theme.border,
    lineOpacity: 1,
    accent: theme.primaryInk,
    accentRuleOpacity: 1,
  }
}

function pickSubscribeVariant(tone: MarketingFooterVariant): ButtonVariant {
  // A primary button has the colour of the branded footer and would vanish on it.
  if (tone == 'brand') {
    return 'outline'
  }

  return 'primary'
}

export function pickFooterDesign(variant: MarketingFooterLayout): FooterDesign {
  const found = FOOTER_DESIGNS.find(function matchesVariant(design) {
    return design.variant == variant
  })

  if (found == null) {
    throw new Error('Unknown marketing footer variant')
  }

  return found
}

function readDesignVariant(design: FooterDesign): MarketingFooterLayout {
  return design.variant
}

function readVariantSize(variant: MarketingFooterLayout): MarketingFooterSize {
  const isSmall = variant.startsWith('small')

  if (isSmall) {
    return 'small'
  }

  return 'large'
}

function readVariantTone(
  variant: MarketingFooterLayout,
): MarketingFooterVariant {
  const isBranded = variant.includes('Branded')

  if (isBranded) {
    return 'brand'
  }

  return 'default'
}

function makeDesign(
  variant: MarketingFooterLayout,
  shape: MarketingFooterShape,
  groupCount: number,
  feature: MarketingFooterFeature,
  showCaption: boolean,
  showLegal: boolean,
  accentRule: boolean,
): FooterDesign {
  return {
    variant,
    size: readVariantSize(variant),
    tone: readVariantTone(variant),
    shape,
    groupCount,
    feature,
    showCaption,
    showLegal,
    accentRule,
  }
}

function pickRootLook(design: FooterDesign, looks: Looks) {
  const isSmall = design.size == 'small'
  const baseLook = isSmall ? looks.rootSmall : looks.rootLarge

  if (design.accentRule) {
    return [baseLook, looks.rootWithAccentRule]
  }

  return baseLook
}

function pickInnerLook(shape: MarketingFooterShape, looks: Looks) {
  const isCentered = shape == 'centered' || shape == 'compactCenter'
  const isCompact = designIsCompact(shape)

  if (isCentered) {
    return looks.innerCenter
  }

  return isCompact ? looks.innerCompact : looks.inner
}

function designIsCompact(shape: MarketingFooterShape): boolean {
  switch (shape) {
    case 'compact':
    case 'compactSplit':
    case 'compactCenter':
    case 'compactStack':
      return true

    case 'columns':
    case 'newsletterTop':
    case 'newsletterSide':
    case 'stacked':
    case 'centered':
    case 'split':
      return false
  }
}

function pickHeaderLook(shape: MarketingFooterShape, looks: Looks) {
  const isCentered = shape == 'centered' || shape == 'compactCenter'

  return isCentered ? looks.headerCenter : looks.header
}

function renderLargeBody(
  { copy, design, onLinkPress, onSubscribePress }: LargeBodyProps,
  looks: Looks,
  theme: Theme,
): ReactNode {
  const ink = pickToneInk(design.tone, theme)
  const isSplit = design.shape == 'split'
  const isSideNewsletter = design.shape == 'newsletterSide'
  const showIntro = design.shape == 'newsletterTop' || isSplit
  const isCentered = design.shape == 'centered'

  return (
    <>
      <View style={pickHeaderLook(design.shape, looks)}>
        <MarketingFooterBrand
          brandName={copy.brandName}
          caption={design.showCaption ? copy.brandCaption : null}
          centered={isCentered}
          variant={design.tone}
        />

        {isSideNewsletter ? (
          <MarketingFooterNewsletter
            actionLabel={copy.subscribeLabel}
            description={copy.newsletterNote}
            placeholder={copy.emailPlaceholder}
            title={copy.newsletterTitle}
            variant={design.tone}
            {...(onSubscribePress ? { onSubscribePress } : {})}
          />
        ) : null}

        {showIntro ? (
          <Text style={[looks.intro, { color: ink.muted }]}>{copy.intro}</Text>
        ) : null}
      </View>

      {isSideNewsletter || design.feature == 'none' ? null : (
        <MarketingFooterFeature
          copy={copy}
          feature={design.feature}
          variant={design.tone}
          {...(onLinkPress ? { onLinkPress } : {})}
          {...(onSubscribePress ? { onSubscribePress } : {})}
        />
      )}

      <MarketingFooterLinks
        count={design.groupCount}
        layout={design.shape == 'stacked' ? 'stack' : 'row'}
        groups={copy.groups}
        variant={design.tone}
        {...(onLinkPress ? { onLinkPress } : {})}
      />

      {design.showLegal ? (
        <MarketingFooterMeta
          backToTopLabel={copy.backToTopLabel}
          layout={design.shape == 'stacked' ? 'stack' : 'row'}
          legalLinks={copy.legalLinks}
          variant={design.tone}
          {...(onLinkPress ? { onLinkPress } : {})}
        />
      ) : null}
    </>
  )
}

function renderSmallBody(
  { copy, design, smallLinks, onLinkPress }: SmallBodyProps,
  looks: Looks,
  theme: Theme,
): ReactNode {
  const isCentered = design.shape == 'compactCenter'
  const isSplit = design.shape == 'compactSplit'
  const isStacked = design.shape == 'compactStack'

  function showSmallLink(label: string) {
    return (
      <LabelLine
        key={label}
        label={label}
        ink={pickToneInk(design.tone, theme)}
        onPress={function pressSmallLink() {
          const isMissing = onLinkPress == null

          if (isMissing) {
            return
          }

          onLinkPress(label)
        }}
      />
    )
  }

  function showSmallLinks() {
    return (
      <View style={isStacked ? looks.linkStack : looks.smallLinkRow}>
        {smallLinks.map(showSmallLink)}
      </View>
    )
  }

  return (
    <>
      <View style={pickHeaderLook(design.shape, looks)}>
        <MarketingFooterBrand
          brandName={copy.brandName}
          caption={design.showCaption ? copy.brandCaption : null}
          centered={isCentered}
          variant={design.tone}
        />

        {isSplit ? showSmallLinks() : null}
      </View>

      {design.feature == 'none' ? null : (
        <MarketingFooterFeature
          copy={copy}
          feature={design.feature}
          variant={design.tone}
          {...(onLinkPress ? { onLinkPress } : {})}
        />
      )}

      {isSplit ? null : showSmallLinks()}

      {design.showLegal ? (
        <MarketingFooterMeta
          backToTopLabel={copy.backToTopLabel}
          layout={isStacked ? 'stack' : 'row'}
          legalLinks={copy.legalLinks}
          variant={design.tone}
          {...(onLinkPress ? { onLinkPress } : {})}
        />
      ) : null}
    </>
  )
}

const FOOTER_DESIGNS: readonly FooterDesign[] = [
  makeDesign('large-01', 'columns', 4, 'none', true, true, false),
  makeDesign('large-02', 'newsletterTop', 3, 'newsletter', true, true, false),
  makeDesign('large-03', 'split', 5, 'social', true, true, false),
  makeDesign('large-04', 'stacked', 2, 'status', false, true, true),
  makeDesign('large-05', 'centered', 3, 'none', true, true, false),
  makeDesign('large-06', 'columns', 5, 'language', true, true, false),
  makeDesign('large-07', 'newsletterSide', 2, 'newsletter', true, true, false),
  makeDesign('large-08', 'split', 4, 'quote', true, true, true),
  makeDesign('large-09', 'stacked', 4, 'contact', true, true, false),
  makeDesign('large-10', 'columns', 2, 'social', false, true, false),
  makeDesign('large-11', 'newsletterTop', 5, 'status', true, false, true),
  makeDesign('large-12', 'centered', 4, 'newsletter', true, true, false),
  makeDesign('large-13', 'split', 3, 'language', false, true, false),
  makeDesign('large-14', 'stacked', 5, 'none', true, true, true),
  makeDesign('large-15', 'columns', 3, 'quote', true, false, false),
  makeDesign('large-16', 'newsletterTop', 4, 'contact', false, true, false),
  makeDesign('small-01', 'compact', 0, 'none', false, true, false),
  makeDesign('small-02', 'compactSplit', 0, 'social', true, true, false),
  makeDesign('small-03', 'compactCenter', 0, 'status', true, false, false),
  makeDesign('small-04', 'compactStack', 0, 'contact', false, true, true),
  makeDesign('largeBranded-01', 'columns', 4, 'none', true, true, true),
  makeDesign(
    'largeBranded-02',
    'newsletterTop',
    3,
    'newsletter',
    true,
    true,
    false,
  ),
  makeDesign('largeBranded-03', 'split', 5, 'social', true, true, false),
  makeDesign('largeBranded-04', 'stacked', 2, 'status', false, true, false),
  makeDesign('largeBranded-05', 'centered', 3, 'none', true, true, true),
  makeDesign('largeBranded-06', 'columns', 5, 'language', true, true, false),
  makeDesign(
    'largeBranded-07',
    'newsletterSide',
    2,
    'newsletter',
    true,
    true,
    true,
  ),
  makeDesign('largeBranded-08', 'split', 4, 'quote', true, true, false),
  makeDesign('largeBranded-09', 'stacked', 4, 'contact', true, true, true),
  makeDesign('largeBranded-10', 'columns', 2, 'social', false, true, false),
  makeDesign(
    'largeBranded-11',
    'newsletterTop',
    5,
    'status',
    true,
    false,
    false,
  ),
  makeDesign('largeBranded-12', 'centered', 4, 'newsletter', true, true, true),
  makeDesign('largeBranded-13', 'split', 3, 'language', false, true, false),
  makeDesign('largeBranded-14', 'stacked', 5, 'none', true, true, false),
  makeDesign('largeBranded-15', 'columns', 3, 'quote', true, false, true),
  makeDesign(
    'largeBranded-16',
    'newsletterTop',
    4,
    'contact',
    false,
    true,
    false,
  ),
  makeDesign('smallBranded-01', 'compact', 0, 'none', false, true, true),
  makeDesign('smallBranded-02', 'compactSplit', 0, 'social', true, true, false),
  makeDesign(
    'smallBranded-03',
    'compactCenter',
    0,
    'status',
    true,
    false,
    false,
  ),
  makeDesign(
    'smallBranded-04',
    'compactStack',
    0,
    'contact',
    false,
    true,
    true,
  ),
]

export const MARKETING_FOOTER_VARIANTS: readonly MarketingFooterLayout[] =
  FOOTER_DESIGNS.map(readDesignVariant)

prepareLooks(describeLooks)
