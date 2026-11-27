import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from './accordion'
import { Badge } from './badge'
import { Button, type ButtonVariant } from './button'
import { Card } from './card'
import { Entrance, type EntrancePreset } from './entrance'
import { HeaderNavigation } from './header-navigation'
import { TextField } from './text-field'
import { theme } from './theme'

export type LandingPagesVariant =
  | 'softwareLaunch'
  | 'teamDashboard'
  | 'studioAgency'
  | 'developerPlatform'
  | 'learningCourse'
  | 'marketplace'
  | 'healthcare'
  | 'mobileApplication'
  | 'eventsConference'
  | 'financeService'
  | 'brandProduct'
  | 'brandAnalytics'
  | 'brandStudio'
  | 'brandDeveloper'
  | 'brandLearning'
  | 'brandMarket'
  | 'brandHealth'
  | 'brandMobile'
  | 'brandEvents'
  | 'brandFinance'

export type LandingPagesTone = 'plain' | 'brand'

export type LandingPagesHero =
  | 'center'
  | 'split'
  | 'mockup'
  | 'quote'
  | 'form'
  | 'angled'

export type LandingPagesProof = 'logos' | 'metrics' | 'quote' | 'none'

export type LandingPagesFeatures = 'cards' | 'list' | 'alternating' | 'grid'

export type LandingPagesClosing = 'cta' | 'newsletter' | 'pricing' | 'faq'

export type LandingPagesNavigation = 'simple' | 'dualTier'

export interface LandingPagesComposition {
  closing: LandingPagesClosing
  features: LandingPagesFeatures
  hero: LandingPagesHero
  navigation: LandingPagesNavigation
  proof: LandingPagesProof
  tone: LandingPagesTone
}

export interface LandingPagesFeatureWords {
  featureOneBody: string
  featureOneTitle: string
  featureFourBody: string
  featureFourTitle: string
  featureThreeBody: string
  featureThreeTitle: string
  featureTwoBody: string
  featureTwoTitle: string
}

export interface LandingPagesMetricWords {
  metricOneFigure: string
  metricOneLabel: string
  metricThreeFigure: string
  metricThreeLabel: string
  metricTwoFigure: string
  metricTwoLabel: string
}

export interface LandingPagesPlanWords {
  planActionLabel: string
  planOneName: string
  planOnePrice: string
  planThreeName: string
  planThreePrice: string
  planTwoName: string
  planTwoPrice: string
}

export interface LandingPagesWords
  extends LandingPagesFeatureWords,
    LandingPagesMetricWords,
    LandingPagesPlanWords {
  closeMenuLabel: string
  closingCaption: string
  closingHeading: string
  closingLead: string
  confirmation: string
  copyright: string
  currentCaption: string
  emailLabel: string
  emailPlaceholder: string
  eyebrow: string
  faqAnswerOne: string
  faqAnswerTwo: string
  faqQuestionOne: string
  faqQuestionTwo: string
  featuresCaption: string
  footerCaption: string
  footerLinkOne: string
  footerLinkThree: string
  footerLinkTwo: string
  heading: string
  heroCaption: string
  lead: string
  logoFour: string
  logoOne: string
  logoThree: string
  logoTwo: string
  menuLabel: string
  navCompany: string
  navDocs: string
  navFeatures: string
  navPricing: string
  primaryAction: string
  productName: string
  proofCaption: string
  quote: string
  quoteName: string
  quoteRole: string
  secondaryAction: string
  subscribeLabel: string
}

interface MarketingLandingPagesProps {
  variant: LandingPagesVariant
  words: LandingPagesWords
  entrance?: EntrancePreset
}

interface LandingPagesFeature {
  body: string
  title: string
}

interface LandingPagesMetric {
  figure: string
  label: string
}

interface LandingPagesPlan {
  actionLabel: string
  name: string
  price: string
}

interface LandingPagesHeaderProps {
  composition: LandingPagesComposition
  words: LandingPagesWords
}

interface LandingPagesHeroProps {
  composition: LandingPagesComposition
  confirmation: string | null
  typedEmail: string
  words: LandingPagesWords
  onTypeEmail: (nextEmail: string) => void
  onSubmitEmail: () => void
}

interface LandingPagesCopyProps {
  centered: boolean
  onBrand: boolean
  words: LandingPagesWords
}

interface LandingPagesPlateProps {
  caption: string
  isTall: boolean
  onBrand: boolean
}

interface LandingPagesEmailProps {
  confirmation: string | null
  typedEmail: string
  words: LandingPagesWords
  onTypeEmail: (nextEmail: string) => void
  onSubmitEmail: () => void
}

interface LandingPagesConfirmationProps {
  line: string | null
}

interface LandingPagesWordsProps {
  words: LandingPagesWords
}

interface LandingPagesProofProps {
  composition: LandingPagesComposition
  words: LandingPagesWords
}

interface LandingPagesFeaturesProps {
  composition: LandingPagesComposition
  words: LandingPagesWords
}

interface LandingPagesClosingProps {
  composition: LandingPagesComposition
  confirmation: string | null
  typedEmail: string
  words: LandingPagesWords
  onTypeEmail: (nextEmail: string) => void
  onSubmitEmail: () => void
}

function LandingConfirmation({ line }: LandingPagesConfirmationProps) {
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

function LandingHeroCopy({ centered, onBrand, words }: LandingPagesCopyProps) {
  const copyLook = pickHeroCopyLook(centered)
  const headingLook = pickHeadingLook(centered, onBrand)
  const leadLook = pickLeadLook(centered, onBrand)
  const actionVariant = pickActionVariant(onBrand)

  return (
    <View style={copyLook}>
      <Badge entrance="none" variant="secondary">
        {words.eyebrow}
      </Badge>

      <Text style={[looks.heroHeading, headingLook]}>{words.heading}</Text>

      <Text style={[looks.heroLead, leadLook]}>{words.lead}</Text>

      <View style={looks.actionRow}>
        <Button
          entrance="none"
          label={words.primaryAction}
          variant={actionVariant}
        />
        <Button
          entrance="none"
          label={words.secondaryAction}
          variant="outline"
        />
      </View>
    </View>
  )
}

function LandingPlate({ caption, isTall, onBrand }: LandingPagesPlateProps) {
  const plateLook = pickPlateLook(onBrand)
  const sizeLook = pickPlateSizeLook(isTall)
  const captionLook = pickPlateCaptionLook(onBrand)

  return (
    <View style={[looks.plate, plateLook, sizeLook]}>
      <Text style={[looks.plateCaption, captionLook]}>{caption}</Text>
    </View>
  )
}

function LandingQuote({ words }: LandingPagesWordsProps) {
  return (
    <View style={looks.quote}>
      <Text style={looks.quoteLine}>{words.quote}</Text>
      <Text style={looks.quoteName}>{words.quoteName}</Text>
      <Text style={looks.quoteRole}>{words.quoteRole}</Text>
    </View>
  )
}

function LandingEmailCapture({
  confirmation,
  typedEmail,
  words,
  onTypeEmail,
  onSubmitEmail,
}: LandingPagesEmailProps) {
  return (
    <View style={looks.capture}>
      <TextField
        entrance="none"
        fieldKind="email"
        label={words.emailLabel}
        placeholder={words.emailPlaceholder}
        typedText={typedEmail}
        onType={onTypeEmail}
      />
      <Button
        entrance="none"
        label={words.subscribeLabel}
        onPress={onSubmitEmail}
      />
      <LandingConfirmation line={confirmation} />
    </View>
  )
}

function LandingHeader({ composition, words }: LandingPagesHeaderProps) {
  const isDualTier = composition.navigation == 'dualTier'
  const featureSublinks = isDualTier
    ? [words.featureOneTitle, words.featureTwoTitle]
    : []
  const pricingSublinks = isDualTier
    ? [words.planOneName, words.planTwoName]
    : []
  const companySublinks = isDualTier
    ? [words.footerLinkOne, words.footerLinkTwo]
    : []
  const docSublinks = isDualTier ? [words.footerLinkThree] : []
  const links: readonly { name: string; sublinks: readonly string[] }[] = [
    { name: words.navFeatures, sublinks: featureSublinks },
    { name: words.navPricing, sublinks: pricingSublinks },
    { name: words.navCompany, sublinks: companySublinks },
    { name: words.navDocs, sublinks: docSublinks },
  ]

  return (
    <HeaderNavigation
      closeMenuLabel={words.closeMenuLabel}
      currentCaption={words.currentCaption}
      entrance="none"
      links={links}
      menuLabel={words.menuLabel}
      primaryAction={words.primaryAction}
      productName={words.productName}
      secondaryAction={words.secondaryAction}
      tier={composition.navigation}
    />
  )
}

function LandingHero({
  composition,
  confirmation,
  typedEmail,
  words,
  onTypeEmail,
  onSubmitEmail,
}: LandingPagesHeroProps) {
  const onBrand = composition.tone == 'brand' && isBandedHero(composition.hero)
  const copy = (
    <LandingHeroCopy
      centered={isCenteredHero(composition.hero)}
      onBrand={onBrand}
      words={words}
    />
  )

  switch (composition.hero) {
    case 'center':
      return (
        <View style={pickBandLook(onBrand)}>
          {copy}
          <LandingPlate
            caption={words.heroCaption}
            isTall={false}
            onBrand={onBrand}
          />
        </View>
      )

    case 'split':
      return (
        <View style={looks.split}>
          {copy}
          <LandingPlate
            caption={words.heroCaption}
            isTall={false}
            onBrand={false}
          />
        </View>
      )

    case 'mockup':
      return (
        <View style={pickBandLook(onBrand)}>
          {copy}
          <View style={looks.plateRow}>
            <LandingPlate
              caption={words.heroCaption}
              isTall={false}
              onBrand={onBrand}
            />
            <LandingPlate
              caption={words.heroCaption}
              isTall
              onBrand={onBrand}
            />
          </View>
        </View>
      )

    case 'quote':
      return (
        <View style={looks.split}>
          {copy}
          <LandingQuote words={words} />
        </View>
      )

    case 'form':
      return (
        <View style={looks.split}>
          {copy}
          <LandingEmailCapture
            confirmation={confirmation}
            typedEmail={typedEmail}
            words={words}
            onTypeEmail={onTypeEmail}
            onSubmitEmail={onSubmitEmail}
          />
        </View>
      )

    case 'angled':
      return (
        <View style={pickAngledLook(onBrand)}>
          {copy}
          <LandingPlate
            caption={words.heroCaption}
            isTall
            onBrand={onBrand}
          />
        </View>
      )
  }
}

function showLogo(name: string) {
  return (
    <Text key={name} style={looks.logo}>
      {name}
    </Text>
  )
}

function showMetric(metric: LandingPagesMetric) {
  return (
    <View key={metric.label} style={looks.metric}>
      <Text style={looks.metricFigure}>{metric.figure}</Text>
      <Text style={looks.metricLabel}>{metric.label}</Text>
    </View>
  )
}

function LandingProof({ composition, words }: LandingPagesProofProps) {
  if (composition.proof == 'none') {
    return null
  }

  if (composition.proof == 'logos') {
    const logos = [
      words.logoOne,
      words.logoTwo,
      words.logoThree,
      words.logoFour,
    ]

    return (
      <View style={looks.section}>
        <Text style={looks.sectionCaption}>{words.proofCaption}</Text>
        <View style={looks.logoRow}>{logos.map(showLogo)}</View>
      </View>
    )
  }

  if (composition.proof == 'metrics') {
    const metrics = readLandingPagesMetrics(words)

    return (
      <View style={looks.section}>
        <Text style={looks.sectionCaption}>{words.proofCaption}</Text>
        <View style={looks.metricRow}>{metrics.map(showMetric)}</View>
      </View>
    )
  }

  return (
    <View style={looks.section}>
      <Text style={looks.sectionCaption}>{words.proofCaption}</Text>
      <LandingQuote words={words} />
    </View>
  )
}

function showFeatureCard(feature: LandingPagesFeature) {
  return (
    <Card entrance="none" key={feature.title} style={looks.featureCard}>
      <Text style={looks.featureTitle}>{feature.title}</Text>
      <Text style={looks.featureBody}>{feature.body}</Text>
    </Card>
  )
}

function showFeatureRow(feature: LandingPagesFeature) {
  return (
    <View key={feature.title} style={looks.featureRow}>
      <Text style={looks.featureTitle}>{feature.title}</Text>
      <Text style={looks.featureBody}>{feature.body}</Text>
    </View>
  )
}

function showAlternatingFeature(feature: LandingPagesFeature, index: number) {
  const isEven = index % 2 == 0
  const rowLook = isEven ? looks.alternatingRow : looks.alternatingRowReversed

  return (
    <View key={feature.title} style={rowLook}>
      <View style={looks.alternatingCopy}>
        <Text style={looks.featureTitle}>{feature.title}</Text>
        <Text style={looks.featureBody}>{feature.body}</Text>
      </View>
      <LandingPlate caption={feature.title} isTall={false} onBrand={false} />
    </View>
  )
}

function LandingFeatures({ composition, words }: LandingPagesFeaturesProps) {
  const features = readLandingPagesFeatures(composition.features, words)

  if (composition.features == 'list') {
    return (
      <View style={looks.section}>
        <Text style={looks.sectionCaption}>{words.featuresCaption}</Text>
        <View style={looks.featureList}>{features.map(showFeatureRow)}</View>
      </View>
    )
  }

  if (composition.features == 'alternating') {
    return (
      <View style={looks.section}>
        <Text style={looks.sectionCaption}>{words.featuresCaption}</Text>
        <View>{features.map(showAlternatingFeature)}</View>
      </View>
    )
  }

  const cardLook =
    composition.features == 'grid' ? looks.featureGrid : looks.featureRow

  return (
    <View style={looks.section}>
      <Text style={looks.sectionCaption}>{words.featuresCaption}</Text>
      <View style={cardLook}>{features.map(showFeatureCard)}</View>
    </View>
  )
}

function showPlan(plan: LandingPagesPlan) {
  return (
    <Card entrance="none" key={plan.name} style={looks.planCard}>
      <Text style={looks.planName}>{plan.name}</Text>
      <Text style={looks.planPrice}>{plan.price}</Text>
      <Button
        entrance="none"
        label={plan.actionLabel}
        size="small"
        variant="outline"
      />
    </Card>
  )
}

function LandingClosing({
  composition,
  confirmation,
  typedEmail,
  words,
  onTypeEmail,
  onSubmitEmail,
}: LandingPagesClosingProps) {
  if (composition.closing == 'newsletter') {
    return (
      <View style={looks.section}>
        <Text style={looks.sectionCaption}>{words.closingCaption}</Text>
        <Text style={looks.closingHeading}>{words.closingHeading}</Text>
        <LandingEmailCapture
          confirmation={confirmation}
          typedEmail={typedEmail}
          words={words}
          onTypeEmail={onTypeEmail}
          onSubmitEmail={onSubmitEmail}
        />
      </View>
    )
  }

  if (composition.closing == 'pricing') {
    const plans = readLandingPagesPlans(words)

    return (
      <View style={looks.section}>
        <Text style={looks.sectionCaption}>{words.closingCaption}</Text>
        <View style={looks.planRow}>{plans.map(showPlan)}</View>
      </View>
    )
  }

  if (composition.closing == 'faq') {
    return (
      <View style={looks.section}>
        <Text style={looks.sectionCaption}>{words.closingCaption}</Text>
        <Accordion
          collapsible
          defaultValue="question-one"
          entrance="none"
          type="single"
        >
          <AccordionItem value="question-one">
            <AccordionTrigger>
              <Text style={looks.faqQuestion}>{words.faqQuestionOne}</Text>
            </AccordionTrigger>
            <AccordionContent>
              <Text style={looks.faqAnswer}>{words.faqAnswerOne}</Text>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="question-two">
            <AccordionTrigger>
              <Text style={looks.faqQuestion}>{words.faqQuestionTwo}</Text>
            </AccordionTrigger>
            <AccordionContent>
              <Text style={looks.faqAnswer}>{words.faqAnswerTwo}</Text>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </View>
    )
  }

  return (
    <View style={looks.section}>
      <Text style={looks.sectionCaption}>{words.closingCaption}</Text>
      <Text style={looks.closingHeading}>{words.closingHeading}</Text>
      <Text style={looks.closingLead}>{words.closingLead}</Text>
      <View style={looks.actionRow}>
        <Button entrance="none" label={words.primaryAction} />
        <Button
          entrance="none"
          label={words.secondaryAction}
          variant="outline"
        />
      </View>
    </View>
  )
}

function LandingFooter({ words }: LandingPagesWordsProps) {
  return (
    <View style={looks.footer}>
      <Text style={looks.footerBrand}>{words.productName}</Text>
      <View style={looks.footerLinks}>
        <Text style={looks.footerLink}>{words.footerLinkOne}</Text>
        <Text style={looks.footerLink}>{words.footerLinkTwo}</Text>
        <Text style={looks.footerLink}>{words.footerLinkThree}</Text>
      </View>
      <Text style={looks.footerCaption}>{words.footerCaption}</Text>
      <Text style={looks.copyright}>{words.copyright}</Text>
    </View>
  )
}

export function MarketingLandingPages({
  variant,
  words,
  entrance = 'none',
}: MarketingLandingPagesProps) {
  const [typedEmail, setTypedEmail] = useState('')
  const [confirmation, setConfirmation] = useState<string | null>(null)
  const composition = pickLandingPagesComposition(variant)

  function handleTypeEmail(nextEmail: string) {
    setTypedEmail(nextEmail)
    setConfirmation(null)
  }

  function handleSubmitEmail() {
    const isEmailMissing = typedEmail == ''

    if (isEmailMissing) {
      return
    }

    setConfirmation(words.confirmation)
  }

  return (
    <Entrance preset={entrance}>
      <View style={looks.screen}>
        <LandingHeader composition={composition} words={words} />
        <LandingHero
          composition={composition}
          confirmation={confirmation}
          typedEmail={typedEmail}
          words={words}
          onTypeEmail={handleTypeEmail}
          onSubmitEmail={handleSubmitEmail}
        />
        <LandingProof composition={composition} words={words} />
        <LandingFeatures composition={composition} words={words} />
        <LandingClosing
          composition={composition}
          confirmation={confirmation}
          typedEmail={typedEmail}
          words={words}
          onTypeEmail={handleTypeEmail}
          onSubmitEmail={handleSubmitEmail}
        />
        <LandingFooter words={words} />
      </View>
    </Entrance>
  )
}

const bandGap = 24
const plateMinHeight = 180
const tallPlateMinHeight = 260
const featureCardMinWidth = 180
const footerLinkGap = 16

const looks = StyleSheet.create({
  screen: {
    width: '100%',
    alignItems: 'stretch',
    gap: 28,
    paddingBottom: theme.dialogGap,
  },
  heroBand: {
    width: '100%',
    alignItems: 'center',
    gap: bandGap,
    padding: theme.dialogPadding,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.secondary,
  },
  heroBandBrand: {
    backgroundColor: theme.foreground,
  },
  heroAngled: {
    width: '100%',
    alignItems: 'center',
    gap: bandGap,
    padding: theme.dialogPadding,
    borderTopLeftRadius: 96,
    borderBottomRightRadius: 96,
    backgroundColor: theme.accent,
  },
  heroAngledBrand: {
    backgroundColor: theme.foreground,
  },
  heroCopy: {
    maxWidth: 440,
    gap: theme.actionGap,
  },
  heroCopyCentered: {
    maxWidth: 560,
    alignItems: 'center',
    gap: theme.actionGap,
  },
  heroHeading: {
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontWeight: '600',
    textAlign: 'left',
  },
  heroHeadingCentered: {
    textAlign: 'center',
  },
  heroHeadingBrand: {
    color: theme.background,
  },
  heroLead: {
    color: theme.mutedForeground,
    fontSize: theme.bodySize,
    lineHeight: 24,
    textAlign: 'left',
  },
  heroLeadCentered: {
    textAlign: 'center',
  },
  heroLeadBrand: {
    color: theme.secondaryForeground,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.actionGap,
    paddingTop: theme.captionGap,
  },
  split: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: bandGap,
  },
  plateRow: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'stretch',
    justifyContent: 'center',
    gap: theme.dialogGap,
  },
  plate: {
    flexGrow: 1,
    minWidth: featureCardMinWidth,
    minHeight: plateMinHeight,
    justifyContent: 'flex-end',
    padding: theme.dialogGap,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.secondary,
  },
  plateTall: {
    minHeight: tallPlateMinHeight,
  },
  plateBrand: {
    backgroundColor: theme.background,
  },
  plateCaption: {
    color: theme.secondaryForeground,
    fontSize: theme.labelSize,
  },
  plateCaptionBrand: {
    color: theme.foreground,
  },
  quote: {
    flexGrow: 1,
    minWidth: featureCardMinWidth,
    gap: theme.actionGap,
    padding: theme.dialogGap,
    borderLeftWidth: 2,
    borderLeftColor: theme.border,
  },
  quoteLine: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '500',
    lineHeight: 26,
  },
  quoteName: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  quoteRole: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  capture: {
    flexGrow: 1,
    minWidth: featureCardMinWidth,
    gap: theme.actionGap,
    padding: theme.dialogGap,
    borderRadius: theme.radiusLarge,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.card,
  },
  confirmation: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  section: {
    width: '100%',
    gap: theme.dialogGap,
  },
  sectionCaption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  logoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: bandGap,
  },
  logo: {
    color: theme.mutedForeground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  metricRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: bandGap,
  },
  metric: {
    flexGrow: 1,
    minWidth: 120,
    gap: theme.captionGap,
    padding: theme.buttonPaddingHorizontal,
    borderRadius: theme.radiusMedium,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.card,
  },
  metricFigure: {
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontWeight: '600',
  },
  metricLabel: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  featureList: {
    width: '100%',
    gap: theme.actionGap,
  },
  featureRow: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    gap: bandGap,
  },
  featureGrid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'stretch',
    gap: theme.dialogGap,
  },
  featureCard: {
    flexGrow: 1,
    minWidth: featureCardMinWidth,
    gap: theme.actionGap,
  },
  featureTitle: {
    flexGrow: 1,
    minWidth: 120,
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  featureBody: {
    flexGrow: 1,
    minWidth: 160,
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    lineHeight: 20,
  },
  alternatingRow: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: bandGap,
    paddingVertical: theme.dialogGap,
  },
  alternatingRowReversed: {
    flexDirection: 'row-reverse',
  },
  alternatingCopy: {
    flexGrow: 1,
    minWidth: 200,
    gap: theme.actionGap,
  },
  closingHeading: {
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontWeight: '600',
  },
  closingLead: {
    color: theme.mutedForeground,
    fontSize: theme.bodySize,
    lineHeight: 24,
  },
  planRow: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'stretch',
    gap: theme.dialogGap,
  },
  planCard: {
    flexGrow: 1,
    minWidth: featureCardMinWidth,
    gap: theme.actionGap,
  },
  planName: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  planPrice: {
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontWeight: '600',
  },
  faqQuestion: {
    color: theme.foreground,
    fontSize: theme.bodySize,
    fontWeight: '500',
  },
  faqAnswer: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    lineHeight: 20,
  },
  footer: {
    width: '100%',
    alignItems: 'center',
    gap: theme.actionGap,
    paddingTop: theme.dialogPadding,
    borderTopWidth: 1,
    borderTopColor: theme.border,
  },
  footerBrand: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  footerLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: footerLinkGap,
  },
  footerLink: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  footerCaption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    textAlign: 'center',
  },
  copyright: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    textAlign: 'center',
  },
})

function isBandedHero(hero: LandingPagesHero): boolean {
  return hero == 'center' || hero == 'mockup' || hero == 'angled'
}

function isCenteredHero(hero: LandingPagesHero): boolean {
  return isBandedHero(hero)
}

function pickActionVariant(onBrand: boolean): ButtonVariant {
  if (onBrand) {
    return 'secondary'
  }

  return 'primary'
}

function pickAngledLook(onBrand: boolean) {
  if (onBrand) {
    return [looks.heroAngled, looks.heroAngledBrand]
  }

  return looks.heroAngled
}

function pickBandLook(onBrand: boolean) {
  if (onBrand) {
    return [looks.heroBand, looks.heroBandBrand]
  }

  return looks.heroBand
}

function pickHeadingLook(centered: boolean, onBrand: boolean) {
  const alignmentLook = centered ? looks.heroHeadingCentered : null
  const toneLook = onBrand ? looks.heroHeadingBrand : null

  return [alignmentLook, toneLook]
}

function pickHeroCopyLook(centered: boolean) {
  if (centered) {
    return looks.heroCopyCentered
  }

  return looks.heroCopy
}

function pickLeadLook(centered: boolean, onBrand: boolean) {
  const alignmentLook = centered ? looks.heroLeadCentered : null
  const toneLook = onBrand ? looks.heroLeadBrand : null

  return [alignmentLook, toneLook]
}

function pickPlateCaptionLook(onBrand: boolean) {
  if (onBrand) {
    return looks.plateCaptionBrand
  }

  return null
}

function pickPlateLook(onBrand: boolean) {
  if (onBrand) {
    return looks.plateBrand
  }

  return null
}

function pickPlateSizeLook(isTall: boolean) {
  if (isTall) {
    return looks.plateTall
  }

  return null
}

export function pickLandingPagesComposition(
  variant: LandingPagesVariant,
): LandingPagesComposition {
  return landingPagesCompositions[variant]
}

export function pickLandingPagesTone(
  variant: LandingPagesVariant,
): LandingPagesTone {
  const composition = pickLandingPagesComposition(variant)

  return composition.tone
}

export function readLandingPagesFeatures(
  layout: LandingPagesFeatures,
  words: LandingPagesFeatureWords,
): readonly LandingPagesFeature[] {
  const firstFeature: LandingPagesFeature = {
    body: words.featureOneBody,
    title: words.featureOneTitle,
  }

  const secondFeature: LandingPagesFeature = {
    body: words.featureTwoBody,
    title: words.featureTwoTitle,
  }

  const thirdFeature: LandingPagesFeature = {
    body: words.featureThreeBody,
    title: words.featureThreeTitle,
  }

  const isGrid = layout == 'grid'

  if (isGrid) {
    const fourthFeature: LandingPagesFeature = {
      body: words.featureFourBody,
      title: words.featureFourTitle,
    }

    return [firstFeature, secondFeature, thirdFeature, fourthFeature]
  }

  return [firstFeature, secondFeature, thirdFeature]
}

function readLandingPagesMetrics(
  words: LandingPagesMetricWords,
): readonly LandingPagesMetric[] {
  const firstMetric: LandingPagesMetric = {
    figure: words.metricOneFigure,
    label: words.metricOneLabel,
  }

  const secondMetric: LandingPagesMetric = {
    figure: words.metricTwoFigure,
    label: words.metricTwoLabel,
  }

  const thirdMetric: LandingPagesMetric = {
    figure: words.metricThreeFigure,
    label: words.metricThreeLabel,
  }

  return [firstMetric, secondMetric, thirdMetric]
}

function readLandingPagesPlans(
  words: LandingPagesPlanWords,
): readonly LandingPagesPlan[] {
  const firstPlan: LandingPagesPlan = {
    actionLabel: words.planActionLabel,
    name: words.planOneName,
    price: words.planOnePrice,
  }

  const secondPlan: LandingPagesPlan = {
    actionLabel: words.planActionLabel,
    name: words.planTwoName,
    price: words.planTwoPrice,
  }

  const thirdPlan: LandingPagesPlan = {
    actionLabel: words.planActionLabel,
    name: words.planThreeName,
    price: words.planThreePrice,
  }

  return [firstPlan, secondPlan, thirdPlan]
}

export const landingPagesVariants: readonly LandingPagesVariant[] = [
  'softwareLaunch',
  'teamDashboard',
  'studioAgency',
  'developerPlatform',
  'learningCourse',
  'marketplace',
  'healthcare',
  'mobileApplication',
  'eventsConference',
  'financeService',
  'brandProduct',
  'brandAnalytics',
  'brandStudio',
  'brandDeveloper',
  'brandLearning',
  'brandMarket',
  'brandHealth',
  'brandMobile',
  'brandEvents',
  'brandFinance',
]

const landingPagesCompositions: Readonly<
  Record<LandingPagesVariant, LandingPagesComposition>
> = {
  softwareLaunch: {
    closing: 'cta',
    features: 'cards',
    hero: 'center',
    navigation: 'simple',
    proof: 'logos',
    tone: 'plain',
  },
  teamDashboard: {
    closing: 'newsletter',
    features: 'list',
    hero: 'split',
    navigation: 'simple',
    proof: 'metrics',
    tone: 'plain',
  },
  studioAgency: {
    closing: 'cta',
    features: 'alternating',
    hero: 'mockup',
    navigation: 'dualTier',
    proof: 'quote',
    tone: 'plain',
  },
  developerPlatform: {
    closing: 'faq',
    features: 'grid',
    hero: 'center',
    navigation: 'simple',
    proof: 'metrics',
    tone: 'plain',
  },
  learningCourse: {
    closing: 'newsletter',
    features: 'list',
    hero: 'form',
    navigation: 'simple',
    proof: 'logos',
    tone: 'plain',
  },
  marketplace: {
    closing: 'pricing',
    features: 'grid',
    hero: 'split',
    navigation: 'dualTier',
    proof: 'logos',
    tone: 'plain',
  },
  healthcare: {
    closing: 'faq',
    features: 'cards',
    hero: 'quote',
    navigation: 'simple',
    proof: 'metrics',
    tone: 'plain',
  },
  mobileApplication: {
    closing: 'cta',
    features: 'cards',
    hero: 'mockup',
    navigation: 'simple',
    proof: 'quote',
    tone: 'plain',
  },
  eventsConference: {
    closing: 'newsletter',
    features: 'alternating',
    hero: 'center',
    navigation: 'dualTier',
    proof: 'logos',
    tone: 'plain',
  },
  financeService: {
    closing: 'pricing',
    features: 'list',
    hero: 'split',
    navigation: 'simple',
    proof: 'metrics',
    tone: 'plain',
  },
  brandProduct: {
    closing: 'cta',
    features: 'cards',
    hero: 'angled',
    navigation: 'simple',
    proof: 'logos',
    tone: 'brand',
  },
  brandAnalytics: {
    closing: 'newsletter',
    features: 'grid',
    hero: 'mockup',
    navigation: 'simple',
    proof: 'metrics',
    tone: 'brand',
  },
  brandStudio: {
    closing: 'cta',
    features: 'alternating',
    hero: 'center',
    navigation: 'dualTier',
    proof: 'quote',
    tone: 'brand',
  },
  brandDeveloper: {
    closing: 'faq',
    features: 'list',
    hero: 'split',
    navigation: 'simple',
    proof: 'metrics',
    tone: 'brand',
  },
  brandLearning: {
    closing: 'newsletter',
    features: 'cards',
    hero: 'form',
    navigation: 'simple',
    proof: 'logos',
    tone: 'brand',
  },
  brandMarket: {
    closing: 'pricing',
    features: 'grid',
    hero: 'angled',
    navigation: 'dualTier',
    proof: 'quote',
    tone: 'brand',
  },
  brandHealth: {
    closing: 'faq',
    features: 'alternating',
    hero: 'quote',
    navigation: 'simple',
    proof: 'metrics',
    tone: 'brand',
  },
  brandMobile: {
    closing: 'cta',
    features: 'cards',
    hero: 'mockup',
    navigation: 'simple',
    proof: 'logos',
    tone: 'brand',
  },
  brandEvents: {
    closing: 'newsletter',
    features: 'grid',
    hero: 'center',
    navigation: 'dualTier',
    proof: 'metrics',
    tone: 'brand',
  },
  brandFinance: {
    closing: 'pricing',
    features: 'list',
    hero: 'split',
    navigation: 'simple',
    proof: 'quote',
    tone: 'brand',
  },
}
