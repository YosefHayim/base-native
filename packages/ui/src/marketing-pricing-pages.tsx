import { type ReactElement, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { Button } from './button'
import { CheckMark } from './check-mark'
import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

export type BillingCycle = 'monthly' | 'annual'

export type MarketingPricingPageVariant =
  | 'simple'
  | 'featured'
  | 'billing'
  | 'comparison'
  | 'addOns'
  | 'faq'
  | 'callout'
  | 'branded'
  | 'paywall'
  | 'enterprise'

export type PricingTone = 'plain' | 'soft' | 'brand'

type PricingLayout = 'cards' | 'compact' | 'featured'

export interface PricingLink {
  id: string
  label: string
}

export interface PricingLine {
  id: string
  label: string
}

export interface PricingPlan {
  id: string
  name: string
  caption: string
  monthlyPrice: string
  annualPrice: string
  period: string
  actionLabel: string
  bullets: readonly PricingLine[]
}

export interface PricingQuestion {
  id: string
  question: string
  answer: string
}

export interface PricingAddOn {
  id: string
  name: string
  price: string
  lead: string
}

export type PricingCell = boolean | string

export interface PricingCompareRow {
  id: string
  label: string
  values: readonly PricingCell[]
}

export interface PricingPagesWords {
  productName: string
  navLinks: readonly PricingLink[]
  menuLabel: string
  signInLabel: string
  startLabel: string
  eyebrow: string
  heading: string
  lead: string
  cycleCaption: string
  monthlyLabel: string
  annualLabel: string
  saveLabel: string
  badgeLabel: string
  noLabel: string
  plans: readonly PricingPlan[]
  featuredPlanId: string
  compareTitle: string
  compareLead: string
  compareHeadings: readonly string[]
  compareRows: readonly PricingCompareRow[]
  addOnsTitle: string
  addOnsLead: string
  addOns: readonly PricingAddOn[]
  faqTitle: string
  faqLead: string
  questions: readonly PricingQuestion[]
  calloutTitle: string
  calloutLead: string
  calloutAction: string
  quote: string
  quoteName: string
  quoteRole: string
  enterpriseTitle: string
  enterpriseLead: string
  contactLabel: string
  contactNote: string
  paywallCaption: string
  restoreLabel: string
  paywallNote: string
  trialLabel: string
  footerNote: string
  copyright: string
  footerLinks: readonly PricingLink[]
}

export interface MarketingPricingPagesProps {
  variant: MarketingPricingPageVariant
  words: PricingPagesWords
  cycle?: BillingCycle
  entrance?: EntrancePreset
}

interface PricingView {
  cycle: BillingCycle
  onCycle: (nextCycle: BillingCycle) => void
  onPickPlan: (planId: string) => void
  selectedPlanId: string
  variant: MarketingPricingPageVariant
  words: PricingPagesWords
}

interface PricingNavProps {
  tone: PricingTone
  words: PricingPagesWords
}

interface PricingWordsProps {
  words: PricingPagesWords
}

interface PricingCalloutProps {
  tone: PricingTone
  words: PricingPagesWords
}

interface PricingHeroProps {
  align: 'center' | 'left'
  cycle: BillingCycle
  eyebrow: string
  lead: string
  onCycle: (nextCycle: BillingCycle) => void
  showToggle: boolean
  title: string
  tone: PricingTone
  words: PricingPagesWords
}

interface PricingCycleToggleProps {
  cycle: BillingCycle
  onCycle: (nextCycle: BillingCycle) => void
  words: PricingPagesWords
}

interface PricingBulletListProps {
  lines: readonly PricingLine[]
}

interface PricingPlanCardProps {
  cycle: BillingCycle
  isFeatured: boolean
  layout: PricingLayout
  onPick: (planId: string) => void
  plan: PricingPlan
  words: PricingPagesWords
}

interface PricingPlanGridProps {
  cycle: BillingCycle
  featuredPlanId: string
  layout: PricingLayout
  onPick: (planId: string) => void
  plans: readonly PricingPlan[]
  words: PricingPagesWords
}

interface PricingPaywallProps {
  cycle: BillingCycle
  onPick: (planId: string) => void
  selectedPlanId: string
  words: PricingPagesWords
}

function showNavLink(link: PricingLink) {
  return (
    <Text key={link.id} style={looks.navLink}>
      {link.label}
    </Text>
  )
}

function showFooterLink(link: PricingLink) {
  return (
    <Text key={link.id} style={looks.footerLink}>
      {link.label}
    </Text>
  )
}

function showCompareHeading(heading: string) {
  return (
    <Text key={heading} style={looks.compareHeading}>
      {heading}
    </Text>
  )
}

function PricingNav({ tone, words }: PricingNavProps) {
  return (
    <View style={[looks.nav, pickNavLook(tone)]}>
      <Text style={[looks.brand, pickBrandLook(tone)]}>
        {words.productName}
      </Text>

      <View style={looks.navLinks}>{words.navLinks.map(showNavLink)}</View>

      <Text style={[looks.navSecondary, pickSecondaryLook(tone)]}>
        {words.menuLabel}
      </Text>
      <Text style={[looks.navSecondary, pickSecondaryLook(tone)]}>
        {words.signInLabel}
      </Text>

      <Button
        entrance="none"
        label={words.startLabel}
        size="small"
        variant={tone == 'brand' ? 'secondary' : 'primary'}
      />
    </View>
  )
}

function PricingCycleToggle({
  cycle,
  onCycle,
  words,
}: PricingCycleToggleProps) {
  function chooseMonthly() {
    onCycle('monthly')
  }

  function chooseAnnual() {
    onCycle('annual')
  }

  const isMonthly = cycle == 'monthly'

  return (
    <View style={looks.toggleRow}>
      <Text style={looks.cycleCaption}>{words.cycleCaption}</Text>

      <View style={looks.toggleTrack}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: isMonthly }}
          onPress={chooseMonthly}
          style={pickToggleLook(isMonthly)}
        >
          <Text style={pickToggleLabelLook(isMonthly)}>
            {words.monthlyLabel}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: isMonthly == false }}
          onPress={chooseAnnual}
          style={pickToggleLook(isMonthly == false)}
        >
          <Text style={pickToggleLabelLook(isMonthly == false)}>
            {words.annualLabel}
          </Text>
        </Pressable>
      </View>

      <Text style={looks.saveNote}>{words.saveLabel}</Text>
    </View>
  )
}

function PricingHero({
  align,
  cycle,
  eyebrow,
  lead,
  onCycle,
  showToggle,
  title,
  tone,
  words,
}: PricingHeroProps) {
  const isCentered = align == 'center'

  return (
    <View style={[looks.hero, pickHeroLook(tone), pickHeroAlignLook(align)]}>
      <Text style={[looks.eyebrow, pickEyebrowLook(tone)]}>{eyebrow}</Text>

      <Text
        style={[
          looks.heading,
          pickHeadingLook(tone),
          isCentered ? looks.centeredText : null,
        ]}
      >
        {title}
      </Text>

      <Text
        style={[
          looks.lead,
          pickLeadLook(tone),
          isCentered ? looks.centeredText : null,
        ]}
      >
        {lead}
      </Text>

      {showToggle ? (
        <PricingCycleToggle cycle={cycle} onCycle={onCycle} words={words} />
      ) : null}
    </View>
  )
}

function showBullet(line: PricingLine) {
  return (
    <View key={line.id} style={looks.bulletRow}>
      <View style={looks.checkPlate}>
        <CheckMark />
      </View>
      <Text style={looks.bullet}>{line.label}</Text>
    </View>
  )
}

function PricingBulletList({ lines }: PricingBulletListProps) {
  return <View style={looks.bulletList}>{lines.map(showBullet)}</View>
}

function PricingPlanCard({
  cycle,
  isFeatured,
  layout,
  onPick,
  plan,
  words,
}: PricingPlanCardProps) {
  function pickPlan() {
    onPick(plan.id)
  }

  return (
    <View
      style={[
        looks.planCard,
        pickPlanCardLook(layout),
        isFeatured ? looks.planFeatured : null,
      ]}
    >
      {isFeatured ? (
        <View style={looks.badgePlate}>
          <Text style={looks.badge}>{words.badgeLabel}</Text>
        </View>
      ) : null}

      <Text style={looks.planName}>{plan.name}</Text>
      <Text style={looks.planCaption}>{plan.caption}</Text>

      <View style={looks.priceLine}>
        <Text style={looks.price}>{pickPlanPrice(plan, cycle)}</Text>
        <Text style={looks.period}>{plan.period}</Text>
      </View>

      <PricingBulletList lines={plan.bullets} />

      <Button
        entrance="none"
        label={plan.actionLabel}
        onPress={pickPlan}
        size="small"
        variant={isFeatured ? 'primary' : 'outline'}
      />
    </View>
  )
}

function PricingPlanGrid({
  cycle,
  featuredPlanId,
  layout,
  onPick,
  plans,
  words,
}: PricingPlanGridProps) {
  function showPlan(plan: PricingPlan) {
    const isFeatured = plan.id == featuredPlanId

    return (
      <PricingPlanCard
        cycle={cycle}
        isFeatured={isFeatured}
        key={plan.id}
        layout={layout}
        onPick={onPick}
        plan={plan}
        words={words}
      />
    )
  }

  return (
    <View style={[looks.planGrid, pickGridLook(layout)]}>
      {plans.map(showPlan)}
    </View>
  )
}

function PricingComparison({ words }: PricingWordsProps) {
  function showCell(cell: PricingCell, index: number) {
    if (typeof cell == 'boolean') {
      if (cell) {
        return (
          <View key={index} style={looks.checkPlate}>
            <CheckMark />
          </View>
        )
      }

      return (
        <Text key={index} style={looks.noCell}>
          {words.noLabel}
        </Text>
      )
    }

    return (
      <Text key={index} style={looks.compareCell}>
        {cell}
      </Text>
    )
  }

  function showRow(row: PricingCompareRow) {
    return (
      <View key={row.id} style={looks.compareRow}>
        <Text style={looks.rowLabel}>{row.label}</Text>
        <View style={looks.rowValues}>{row.values.map(showCell)}</View>
      </View>
    )
  }

  return (
    <View style={looks.sectionBlock}>
      <Text style={looks.sectionHeading}>{words.compareTitle}</Text>
      <Text style={looks.sectionLead}>{words.compareLead}</Text>

      <View style={looks.compareTable}>
        <View style={looks.compareHeadRow}>
          <View style={looks.compareSpacer} />
          <View style={looks.rowValues}>
            {words.compareHeadings.map(showCompareHeading)}
          </View>
        </View>

        {words.compareRows.map(showRow)}
      </View>
    </View>
  )
}

function showAddOn(addOn: PricingAddOn) {
  return (
    <View key={addOn.id} style={looks.addOnItem}>
      <Text style={looks.addOnName}>{addOn.name}</Text>
      <Text style={looks.addOnPrice}>{addOn.price}</Text>
      <Text style={looks.addOnLead}>{addOn.lead}</Text>
    </View>
  )
}

function PricingAddOns({ words }: PricingWordsProps) {
  return (
    <View style={looks.sectionBlock}>
      <Text style={looks.sectionHeading}>{words.addOnsTitle}</Text>
      <Text style={looks.sectionLead}>{words.addOnsLead}</Text>
      <View style={looks.addOnList}>{words.addOns.map(showAddOn)}</View>
    </View>
  )
}

function showQuestion(question: PricingQuestion) {
  return (
    <View key={question.id} style={looks.faqItem}>
      <Text style={looks.faqQuestion}>{question.question}</Text>
      <Text style={looks.faqAnswer}>{question.answer}</Text>
    </View>
  )
}

function PricingFaq({ words }: PricingWordsProps) {
  return (
    <View style={looks.sectionBlock}>
      <Text style={looks.sectionHeading}>{words.faqTitle}</Text>
      <Text style={looks.sectionLead}>{words.faqLead}</Text>
      <View style={looks.faqList}>{words.questions.map(showQuestion)}</View>
    </View>
  )
}

function PricingCallout({ tone, words }: PricingCalloutProps) {
  return (
    <View style={[looks.callout, pickCalloutLook(tone)]}>
      <Text style={[looks.calloutTitle, pickCalloutTitleLook(tone)]}>
        {words.calloutTitle}
      </Text>
      <Text style={[looks.calloutLead, pickCalloutLeadLook(tone)]}>
        {words.calloutLead}
      </Text>
      <Button
        entrance="none"
        label={words.calloutAction}
        size="small"
        variant={tone == 'brand' ? 'secondary' : 'primary'}
      />
    </View>
  )
}

function PricingQuote({ words }: PricingWordsProps) {
  return (
    <View style={looks.quotePlate}>
      <Text style={looks.quote}>{words.quote}</Text>
      <Text style={looks.quotePerson}>{words.quoteName}</Text>
      <Text style={looks.quoteRole}>{words.quoteRole}</Text>
    </View>
  )
}

function PricingEnterprise({ words }: PricingWordsProps) {
  return (
    <View style={looks.enterprisePlate}>
      <Text style={looks.sectionHeading}>{words.enterpriseTitle}</Text>
      <Text style={looks.sectionLead}>{words.enterpriseLead}</Text>
      <Button entrance="none" label={words.contactLabel} size="small" />
      <Text style={looks.contactNote}>{words.contactNote}</Text>
    </View>
  )
}

function PricingPaywall({
  cycle,
  onPick,
  selectedPlanId,
  words,
}: PricingPaywallProps) {
  function startTrial() {
    onPick(readFeaturedPlan(words.plans, words.featuredPlanId).id)
  }

  function showPaywallPlan(plan: PricingPlan) {
    const isSelected = plan.id == selectedPlanId

    function selectPlan() {
      onPick(plan.id)
    }

    return (
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: isSelected }}
        key={plan.id}
        onPress={selectPlan}
        style={[looks.paywallRow, isSelected ? looks.paywallSelected : null]}
      >
        <Text style={looks.planName}>{plan.name}</Text>
        <Text style={looks.price}>{pickPlanPrice(plan, cycle)}</Text>
        <Text style={looks.period}>{plan.period}</Text>
      </Pressable>
    )
  }

  return (
    <View style={looks.paywallCard}>
      <Text style={looks.paywallCaption}>{words.paywallCaption}</Text>

      <View style={looks.paywallPlans}>{words.plans.map(showPaywallPlan)}</View>

      <Text style={looks.trial}>{words.trialLabel}</Text>

      <Button
        entrance="none"
        label={words.startLabel}
        onPress={startTrial}
        size="small"
      />

      <Text style={looks.paywallNote}>{words.paywallNote}</Text>
      <Text style={looks.restore}>{words.restoreLabel}</Text>
    </View>
  )
}

function PricingFooter({ words }: PricingWordsProps) {
  return (
    <View style={looks.footer}>
      <View style={looks.footerLinks}>
        {words.footerLinks.map(showFooterLink)}
      </View>
      <Text style={looks.footerNote}>{words.footerNote}</Text>
      <Text style={looks.copyright}>{words.copyright}</Text>
    </View>
  )
}

function showSimplePage(view: PricingView) {
  return (
    <View style={looks.sheet}>
      <PricingNav tone="plain" words={view.words} />
      <PricingHero
        align="center"
        cycle={view.cycle}
        eyebrow={view.words.eyebrow}
        lead={view.words.lead}
        onCycle={view.onCycle}
        showToggle={false}
        title={view.words.heading}
        tone="plain"
        words={view.words}
      />
      <PricingPlanGrid
        cycle={view.cycle}
        featuredPlanId=""
        layout="cards"
        onPick={view.onPickPlan}
        plans={view.words.plans}
        words={view.words}
      />
      <PricingFooter words={view.words} />
    </View>
  )
}

function showFeaturedPage(view: PricingView) {
  return (
    <View style={looks.sheet}>
      <PricingNav tone="plain" words={view.words} />
      <PricingHero
        align="left"
        cycle={view.cycle}
        eyebrow={view.words.eyebrow}
        lead={view.words.lead}
        onCycle={view.onCycle}
        showToggle={false}
        title={view.words.heading}
        tone="plain"
        words={view.words}
      />
      <PricingPlanGrid
        cycle={view.cycle}
        featuredPlanId={view.words.featuredPlanId}
        layout="featured"
        onPick={view.onPickPlan}
        plans={view.words.plans}
        words={view.words}
      />
      <PricingQuote words={view.words} />
      <PricingFooter words={view.words} />
    </View>
  )
}

function showBillingPage(view: PricingView) {
  return (
    <View style={looks.sheet}>
      <PricingNav tone="plain" words={view.words} />
      <PricingHero
        align="center"
        cycle={view.cycle}
        eyebrow={view.words.eyebrow}
        lead={view.words.lead}
        onCycle={view.onCycle}
        showToggle={true}
        title={view.words.heading}
        tone="plain"
        words={view.words}
      />
      <PricingPlanGrid
        cycle={view.cycle}
        featuredPlanId={view.words.featuredPlanId}
        layout="cards"
        onPick={view.onPickPlan}
        plans={view.words.plans}
        words={view.words}
      />
      <PricingFaq words={view.words} />
      <PricingFooter words={view.words} />
    </View>
  )
}

function showComparisonPage(view: PricingView) {
  return (
    <View style={looks.sheet}>
      <PricingNav tone="plain" words={view.words} />
      <PricingHero
        align="left"
        cycle={view.cycle}
        eyebrow={view.words.eyebrow}
        lead={view.words.lead}
        onCycle={view.onCycle}
        showToggle={false}
        title={view.words.heading}
        tone="plain"
        words={view.words}
      />
      <PricingComparison words={view.words} />
      <PricingPlanGrid
        cycle={view.cycle}
        featuredPlanId=""
        layout="compact"
        onPick={view.onPickPlan}
        plans={view.words.plans}
        words={view.words}
      />
      <PricingFooter words={view.words} />
    </View>
  )
}

function showAddOnsPage(view: PricingView) {
  return (
    <View style={looks.sheet}>
      <PricingNav tone="plain" words={view.words} />
      <PricingHero
        align="left"
        cycle={view.cycle}
        eyebrow={view.words.eyebrow}
        lead={view.words.lead}
        onCycle={view.onCycle}
        showToggle={true}
        title={view.words.heading}
        tone="soft"
        words={view.words}
      />
      <PricingPlanGrid
        cycle={view.cycle}
        featuredPlanId=""
        layout="compact"
        onPick={view.onPickPlan}
        plans={view.words.plans}
        words={view.words}
      />
      <PricingAddOns words={view.words} />
      <PricingFooter words={view.words} />
    </View>
  )
}

function showFaqPage(view: PricingView) {
  return (
    <View style={looks.sheet}>
      <PricingNav tone="plain" words={view.words} />
      <PricingHero
        align="center"
        cycle={view.cycle}
        eyebrow={view.words.eyebrow}
        lead={view.words.lead}
        onCycle={view.onCycle}
        showToggle={false}
        title={view.words.heading}
        tone="soft"
        words={view.words}
      />
      <PricingPlanGrid
        cycle={view.cycle}
        featuredPlanId={view.words.featuredPlanId}
        layout="cards"
        onPick={view.onPickPlan}
        plans={view.words.plans}
        words={view.words}
      />
      <PricingFaq words={view.words} />
      <PricingFooter words={view.words} />
    </View>
  )
}

function showCalloutPage(view: PricingView) {
  return (
    <View style={looks.sheet}>
      <PricingNav tone="plain" words={view.words} />
      <PricingCallout tone="soft" words={view.words} />
      <PricingHero
        align="left"
        cycle={view.cycle}
        eyebrow={view.words.eyebrow}
        lead={view.words.lead}
        onCycle={view.onCycle}
        showToggle={false}
        title={view.words.heading}
        tone="plain"
        words={view.words}
      />
      <PricingPlanGrid
        cycle={view.cycle}
        featuredPlanId={view.words.featuredPlanId}
        layout="featured"
        onPick={view.onPickPlan}
        plans={view.words.plans}
        words={view.words}
      />
      <PricingFooter words={view.words} />
    </View>
  )
}

function showBrandedPage(view: PricingView) {
  return (
    <View style={looks.sheet}>
      <PricingNav tone="brand" words={view.words} />
      <PricingHero
        align="center"
        cycle={view.cycle}
        eyebrow={view.words.eyebrow}
        lead={view.words.lead}
        onCycle={view.onCycle}
        showToggle={true}
        title={view.words.heading}
        tone="brand"
        words={view.words}
      />
      <PricingPlanGrid
        cycle={view.cycle}
        featuredPlanId={view.words.featuredPlanId}
        layout="featured"
        onPick={view.onPickPlan}
        plans={view.words.plans}
        words={view.words}
      />
      <PricingCallout tone="brand" words={view.words} />
      <PricingFooter words={view.words} />
    </View>
  )
}

function showPaywallPage(view: PricingView) {
  return (
    <View style={looks.sheet}>
      <PricingNav tone="soft" words={view.words} />
      <PricingHero
        align="center"
        cycle={view.cycle}
        eyebrow={view.words.eyebrow}
        lead={view.words.lead}
        onCycle={view.onCycle}
        showToggle={true}
        title={view.words.heading}
        tone="soft"
        words={view.words}
      />
      <PricingPaywall
        cycle={view.cycle}
        onPick={view.onPickPlan}
        selectedPlanId={view.selectedPlanId}
        words={view.words}
      />
      <PricingFooter words={view.words} />
    </View>
  )
}

function showEnterprisePage(view: PricingView) {
  return (
    <View style={looks.sheet}>
      <PricingNav tone="plain" words={view.words} />
      <PricingHero
        align="left"
        cycle={view.cycle}
        eyebrow={view.words.eyebrow}
        lead={view.words.lead}
        onCycle={view.onCycle}
        showToggle={false}
        title={view.words.heading}
        tone="plain"
        words={view.words}
      />
      <PricingEnterprise words={view.words} />
      <PricingComparison words={view.words} />
      <PricingFooter words={view.words} />
    </View>
  )
}

function showVariant(view: PricingView): ReactElement {
  switch (view.variant) {
    case 'simple':
      return showSimplePage(view)

    case 'featured':
      return showFeaturedPage(view)

    case 'billing':
      return showBillingPage(view)

    case 'comparison':
      return showComparisonPage(view)

    case 'addOns':
      return showAddOnsPage(view)

    case 'faq':
      return showFaqPage(view)

    case 'callout':
      return showCalloutPage(view)

    case 'branded':
      return showBrandedPage(view)

    case 'paywall':
      return showPaywallPage(view)

    case 'enterprise':
      return showEnterprisePage(view)
  }
}

export function MarketingPricingPages({
  cycle = 'monthly',
  entrance = 'rise',
  variant,
  words,
}: MarketingPricingPagesProps) {
  const [chosenCycle, setChosenCycle] = useState(cycle)
  const featuredPlan = readFeaturedPlan(words.plans, words.featuredPlanId)
  const [chosenPlanId, setChosenPlanId] = useState(featuredPlan.id)

  function chooseCycle(nextCycle: BillingCycle) {
    setChosenCycle(nextCycle)
  }

  function choosePlan(planId: string) {
    setChosenPlanId(planId)
  }

  const view: PricingView = {
    cycle: chosenCycle,
    onCycle: chooseCycle,
    onPickPlan: choosePlan,
    selectedPlanId: chosenPlanId,
    variant,
    words,
  }

  return (
    <Entrance preset={entrance} style={looks.page}>
      {showVariant(view)}
    </Entrance>
  )
}

const STRONG_WEIGHT = '600' as const
const BOLD_WEIGHT = '700' as const

const hairline = 1
const sectionGap = 28
const tileGap = 12
const wideGap = 40
const navSide = 20
const blockPadding = 24
const heroPadding = 32
const compareLabelWidth = 140
const compareCellWidth = 88
const paywallWidth = 360
const checkSide = 20

const looks = StyleSheet.create({
  page: {
    alignSelf: 'stretch',
    width: '100%',
  },
  sheet: {
    alignSelf: 'stretch',
    width: '100%',
    gap: sectionGap,
    paddingBottom: blockPadding,
  },
  nav: {
    alignItems: 'center',
    borderBottomColor: theme.border,
    borderBottomWidth: hairline,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tileGap,
    paddingHorizontal: navSide,
    paddingVertical: navSide,
  },
  navBrand: {
    backgroundColor: theme.foreground,
  },
  navSoft: {
    backgroundColor: theme.secondary,
  },
  brand: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: BOLD_WEIGHT,
  },
  brandOnDark: {
    color: theme.background,
  },
  navLinks: {
    alignItems: 'center',
    flexDirection: 'row',
    flexGrow: 1,
    flexWrap: 'wrap',
    gap: tileGap,
  },
  navLink: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  navSecondary: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  secondaryOnDark: {
    color: theme.background,
  },
  hero: {
    alignSelf: 'stretch',
    gap: theme.actionGap,
    paddingHorizontal: blockPadding,
    paddingVertical: heroPadding,
  },
  heroSoft: {
    backgroundColor: theme.secondary,
  },
  heroBrand: {
    backgroundColor: theme.foreground,
  },
  heroCentered: {
    alignItems: 'center',
  },
  eyebrow: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    fontWeight: STRONG_WEIGHT,
    letterSpacing: 1,
  },
  eyebrowOnDark: {
    color: theme.background,
  },
  heading: {
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontWeight: BOLD_WEIGHT,
    maxWidth: 560,
  },
  headingOnDark: {
    color: theme.background,
  },
  lead: {
    color: theme.mutedForeground,
    fontSize: theme.bodySize,
    maxWidth: 520,
  },
  leadOnDark: {
    color: theme.background,
  },
  centeredText: {
    textAlign: 'center',
  },
  cycleCaption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  toggleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tileGap,
    marginTop: theme.actionGap,
  },
  toggleTrack: {
    backgroundColor: theme.secondary,
    borderRadius: theme.radiusMedium,
    flexDirection: 'row',
    gap: theme.switchInset,
    padding: theme.switchInset,
  },
  toggleChoice: {
    borderRadius: theme.radiusMedium,
    paddingHorizontal: theme.buttonPaddingSmall,
    paddingVertical: theme.switchInset,
  },
  toggleChosen: {
    backgroundColor: theme.background,
  },
  toggleLabel: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  toggleLabelChosen: {
    color: theme.foreground,
    fontWeight: STRONG_WEIGHT,
  },
  saveNote: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  planGrid: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tileGap,
    paddingHorizontal: blockPadding,
  },
  planGridCompact: {
    flexDirection: 'column',
  },
  planCard: {
    backgroundColor: theme.card,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    borderWidth: hairline,
    flexGrow: 1,
    gap: theme.actionGap,
    minWidth: 200,
    padding: blockPadding,
  },
  planCardCompact: {
    minWidth: 0,
  },
  planFeatured: {
    borderColor: theme.foreground,
    borderWidth: theme.focusRingWidth,
  },
  badgePlate: {
    alignSelf: 'flex-start',
    backgroundColor: theme.foreground,
    borderRadius: theme.radiusMedium,
    paddingHorizontal: theme.actionGap,
    paddingVertical: theme.switchInset,
  },
  badge: {
    color: theme.background,
    fontSize: theme.labelSize,
    fontWeight: STRONG_WEIGHT,
  },
  planName: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: STRONG_WEIGHT,
  },
  planCaption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  priceLine: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.captionGap,
  },
  price: {
    color: theme.foreground,
    fontSize: 28,
    fontWeight: BOLD_WEIGHT,
  },
  period: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  bulletList: {
    gap: theme.captionGap,
  },
  bulletRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: theme.actionGap,
  },
  checkPlate: {
    alignItems: 'center',
    height: checkSide,
    justifyContent: 'center',
    width: checkSide,
  },
  bullet: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  sectionBlock: {
    gap: theme.actionGap,
    paddingHorizontal: blockPadding,
  },
  sectionHeading: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: STRONG_WEIGHT,
  },
  sectionLead: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  compareTable: {
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    borderWidth: hairline,
    marginTop: theme.actionGap,
  },
  compareHeadRow: {
    backgroundColor: theme.secondary,
    flexDirection: 'row',
    paddingVertical: theme.actionGap,
  },
  compareSpacer: {
    width: compareLabelWidth,
  },
  compareRow: {
    borderTopColor: theme.border,
    borderTopWidth: hairline,
    flexDirection: 'row',
    paddingVertical: theme.actionGap,
  },
  rowLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    width: compareLabelWidth,
  },
  rowValues: {
    flexDirection: 'row',
    flexGrow: 1,
  },
  compareHeading: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: STRONG_WEIGHT,
    textAlign: 'center',
    width: compareCellWidth,
  },
  compareCell: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    textAlign: 'center',
    width: compareCellWidth,
  },
  noCell: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    textAlign: 'center',
    width: compareCellWidth,
  },
  addOnList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tileGap,
    marginTop: theme.actionGap,
  },
  addOnItem: {
    backgroundColor: theme.secondary,
    borderRadius: theme.radiusMedium,
    flexGrow: 1,
    gap: theme.captionGap,
    minWidth: 180,
    padding: blockPadding,
  },
  addOnName: {
    color: theme.foreground,
    fontSize: theme.bodySize,
    fontWeight: STRONG_WEIGHT,
  },
  addOnPrice: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  addOnLead: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  faqList: {
    gap: theme.actionGap,
    marginTop: theme.actionGap,
  },
  faqItem: {
    borderBottomColor: theme.border,
    borderBottomWidth: hairline,
    gap: theme.captionGap,
    paddingBottom: theme.actionGap,
  },
  faqQuestion: {
    color: theme.foreground,
    fontSize: theme.bodySize,
    fontWeight: STRONG_WEIGHT,
  },
  faqAnswer: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  callout: {
    alignItems: 'center',
    gap: theme.actionGap,
    marginHorizontal: blockPadding,
    padding: wideGap,
  },
  calloutSoft: {
    backgroundColor: theme.secondary,
  },
  calloutBrand: {
    backgroundColor: theme.foreground,
  },
  calloutTitle: {
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontWeight: BOLD_WEIGHT,
    textAlign: 'center',
  },
  calloutLead: {
    color: theme.mutedForeground,
    fontSize: theme.bodySize,
    textAlign: 'center',
  },
  calloutTitleOnDark: {
    color: theme.background,
  },
  calloutLeadOnDark: {
    color: theme.background,
  },
  quotePlate: {
    alignSelf: 'stretch',
    backgroundColor: theme.secondary,
    borderRadius: theme.radiusLarge,
    gap: theme.captionGap,
    marginHorizontal: blockPadding,
    padding: blockPadding,
  },
  quote: {
    color: theme.foreground,
    fontSize: theme.bodySize,
  },
  quotePerson: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: STRONG_WEIGHT,
  },
  quoteRole: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  enterprisePlate: {
    alignItems: 'flex-start',
    backgroundColor: theme.secondary,
    borderRadius: theme.radiusLarge,
    gap: theme.actionGap,
    marginHorizontal: blockPadding,
    padding: wideGap,
  },
  contactNote: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  paywallCard: {
    alignSelf: 'center',
    backgroundColor: theme.card,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    borderWidth: hairline,
    gap: theme.actionGap,
    maxWidth: paywallWidth,
    padding: blockPadding,
    width: '100%',
  },
  paywallCaption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  paywallPlans: {
    gap: theme.actionGap,
  },
  paywallRow: {
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    borderWidth: hairline,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.captionGap,
    padding: theme.buttonPaddingSmall,
  },
  paywallSelected: {
    borderColor: theme.foreground,
    borderWidth: theme.focusRingWidth,
  },
  trial: {
    color: theme.foreground,
    fontSize: theme.bodySize,
    fontWeight: STRONG_WEIGHT,
  },
  paywallNote: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  restore: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    textDecorationLine: 'underline',
  },
  footer: {
    borderTopColor: theme.border,
    borderTopWidth: hairline,
    gap: theme.captionGap,
    marginHorizontal: blockPadding,
    paddingTop: blockPadding,
  },
  footerLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tileGap,
  },
  footerLink: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  footerNote: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  copyright: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})

export function pickPlanPrice(plan: PricingPlan, cycle: BillingCycle): string {
  const isAnnual = cycle == 'annual'

  if (isAnnual) {
    return plan.annualPrice
  }

  return plan.monthlyPrice
}

export function pickNextCycle(cycle: BillingCycle): BillingCycle {
  const isMonthly = cycle == 'monthly'

  if (isMonthly) {
    return 'annual'
  }

  return 'monthly'
}

export function pickVariantTone(
  variant: MarketingPricingPageVariant,
): PricingTone {
  switch (variant) {
    case 'branded':
      return 'brand'

    case 'addOns':
    case 'callout':
    case 'enterprise':
    case 'faq':
    case 'paywall':
      return 'soft'

    default:
      return 'plain'
  }
}

export function pickPlanLayout(
  variant: MarketingPricingPageVariant,
): PricingLayout {
  switch (variant) {
    case 'comparison':
    case 'addOns':
      return 'compact'

    case 'featured':
    case 'branded':
    case 'callout':
      return 'featured'

    default:
      return 'cards'
  }
}

export function readFeaturedPlan(
  plans: readonly PricingPlan[],
  featuredPlanId: string,
): PricingPlan {
  const featuredPlan = plans.find(function isFeatured(plan) {
    return plan.id == featuredPlanId
  })

  if (featuredPlan == null) {
    throw new Error('Pricing pages need a featured plan')
  }

  return featuredPlan
}

function pickNavLook(tone: PricingTone) {
  switch (tone) {
    case 'brand':
      return looks.navBrand

    case 'soft':
      return looks.navSoft

    case 'plain':
      return null
  }
}

function pickBrandLook(tone: PricingTone) {
  const isBrand = tone == 'brand'

  if (isBrand) {
    return looks.brandOnDark
  }

  return null
}

function pickSecondaryLook(tone: PricingTone) {
  const isBrand = tone == 'brand'

  if (isBrand) {
    return looks.secondaryOnDark
  }

  return null
}

function pickHeroLook(tone: PricingTone) {
  switch (tone) {
    case 'brand':
      return looks.heroBrand

    case 'soft':
      return looks.heroSoft

    case 'plain':
      return null
  }
}

function pickHeroAlignLook(align: 'center' | 'left') {
  const isCentered = align == 'center'

  if (isCentered) {
    return looks.heroCentered
  }

  return null
}

function pickEyebrowLook(tone: PricingTone) {
  const isBrand = tone == 'brand'

  if (isBrand) {
    return looks.eyebrowOnDark
  }

  return null
}

function pickHeadingLook(tone: PricingTone) {
  const isBrand = tone == 'brand'

  if (isBrand) {
    return looks.headingOnDark
  }

  return null
}

function pickLeadLook(tone: PricingTone) {
  const isBrand = tone == 'brand'

  if (isBrand) {
    return looks.leadOnDark
  }

  return null
}

function pickToggleLook(isChosen: boolean) {
  if (isChosen) {
    return [looks.toggleChoice, looks.toggleChosen]
  }

  return [looks.toggleChoice, null]
}

function pickToggleLabelLook(isChosen: boolean) {
  if (isChosen) {
    return [looks.toggleLabel, looks.toggleLabelChosen]
  }

  return [looks.toggleLabel, null]
}

function pickPlanCardLook(layout: PricingLayout) {
  const isCompact = layout == 'compact'

  if (isCompact) {
    return looks.planCardCompact
  }

  return null
}

function pickGridLook(layout: PricingLayout) {
  const isCompact = layout == 'compact'

  if (isCompact) {
    return looks.planGridCompact
  }

  return null
}

function pickCalloutLook(tone: PricingTone) {
  const isBrand = tone == 'brand'

  if (isBrand) {
    return looks.calloutBrand
  }

  return looks.calloutSoft
}

function pickCalloutTitleLook(tone: PricingTone) {
  const isBrand = tone == 'brand'

  if (isBrand) {
    return looks.calloutTitleOnDark
  }

  return null
}

function pickCalloutLeadLook(tone: PricingTone) {
  const isBrand = tone == 'brand'

  if (isBrand) {
    return looks.calloutLeadOnDark
  }

  return null
}
