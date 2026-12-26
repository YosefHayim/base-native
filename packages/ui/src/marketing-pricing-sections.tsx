import { useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import { Badge } from './badge'
import { Button, type ButtonVariant } from './button'
import { CheckMark } from './check-mark'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

export type PricingTermId = 'monthly' | 'yearly'

export type PricingTone = 'default' | 'brand'

export type PricingVariant =
  | 'simpleIcon'
  | 'callout'
  | 'offsetIcon'
  | 'dualCheck'
  | 'badges'
  | 'abstractAngles'
  | 'accentLine'
  | 'dualActions'
  | 'banner'
  | 'primaryCards01'
  | 'primaryCards02'
  | 'comparison01'
  | 'comparison02'
  | 'simpleCards01'
  | 'simpleCards02'
  | 'simpleCards03'
  | 'simpleCards04'
  | 'featuredCards01'
  | 'featuredCards02'
  | 'featuredCards03'
  | 'featuredCards04'
  | 'mobilePaywall'

export interface PricingTerm {
  id: PricingTermId
  label: string
  note: string
}

export interface PricingPlan {
  id: string
  name: string
  monthlyPrice: string
  yearlyPrice: string
  description: string
  features: readonly string[]
  actionLabel: string
  badge?: string
  isFeatured?: boolean
}

export interface PricingCheckGroup {
  id: string
  title: string
  items: readonly string[]
}

export interface PricingComparisonRow {
  id: string
  label: string
  values: readonly string[]
}

export interface PricingAction {
  id: string
  label: string
  variant: ButtonVariant
  onPress?: () => void
}

interface OptionalButtonConfig {
  label: string
  onPress: (() => void) | null
  variant: ButtonVariant
}

interface PricingFields {
  eyebrow?: string
  title: string
  supporting: string
  secondaryLabel?: string
  onSecondaryAction?: () => void
  onPrimaryAction?: () => void
  onSelectPlan?: (planId: string) => void
  defaultTerm?: PricingTermId
  tone?: PricingTone
  style?: StyleProp<ViewStyle>
}

interface StatementSection extends PricingFields {
  variant:
    | 'simpleIcon'
    | 'callout'
    | 'offsetIcon'
    | 'abstractAngles'
    | 'accentLine'
  actionLabel: string
  iconLabel: string
  priceLine: string
  checkItems: readonly string[]
}

interface DualCheckSection extends PricingFields {
  variant: 'dualCheck'
  checkGroups: readonly PricingCheckGroup[]
  actions: readonly PricingAction[]
}

interface DualActionsSection extends PricingFields {
  variant: 'dualActions'
  actions: readonly PricingAction[]
}

type DualSection = DualCheckSection | DualActionsSection

interface BannerSection extends PricingFields {
  variant: 'banner'
  plans: readonly PricingPlan[]
  bannerLabel: string
}

interface BadgesSection extends PricingFields {
  variant: 'badges'
  plans: readonly PricingPlan[]
}

type BannerLikeSection = BannerSection | BadgesSection

interface CardsSection extends PricingFields {
  variant:
    | 'primaryCards01'
    | 'primaryCards02'
    | 'simpleCards01'
    | 'simpleCards02'
    | 'simpleCards03'
    | 'simpleCards04'
    | 'featuredCards01'
    | 'featuredCards02'
    | 'featuredCards03'
    | 'featuredCards04'
    | 'mobilePaywall'
  plans: readonly PricingPlan[]
  terms: readonly PricingTerm[] | null
}

interface ComparisonSection extends PricingFields {
  variant: 'comparison01' | 'comparison02'
  plans: readonly PricingPlan[]
  rows: readonly PricingComparisonRow[]
  terms: readonly PricingTerm[] | null
}

export type MarketingPricingSectionsProps =
  | StatementSection
  | DualSection
  | BannerLikeSection
  | CardsSection
  | ComparisonSection

type CardArrangement = 'plain' | 'bordered' | 'compact' | 'featured' | 'paywall'

interface PricingState {
  term: PricingTermId
  selectedPlanId: string | null
  onChooseTerm: (term: PricingTermId) => void
  onSelectPlan: (planId: string) => void
}

interface CheckItemProps {
  label: string
}

interface PlanCardConfig {
  arrangement: CardArrangement
  cycleNote: string | null
  isSelected: boolean
  onSelect: (planId: string) => void
  plan: PricingPlan
  term: PricingTermId
}

interface HeadingConfig {
  eyebrow: string | null
  isCentered: boolean
  supporting: string
  title: string
}

function showHeading(config: HeadingConfig, looks: Looks) {
  const columnLook = config.isCentered ? looks.centeredColumn : looks.heading

  const titleLook = config.isCentered ? looks.centeredTitle : looks.title

  const supportingLook = config.isCentered
    ? looks.centeredSupporting
    : looks.supporting

  return (
    <View style={columnLook}>
      {showEyebrow(config.eyebrow, looks)}
      <Text accessibilityRole="header" style={titleLook}>
        {config.title}
      </Text>
      <Text style={supportingLook}>{config.supporting}</Text>
    </View>
  )
}

function showEyebrow(eyebrow: string | null, looks: Looks) {
  const isMissing = eyebrow == null

  if (isMissing) {
    return null
  }

  return <Text style={looks.eyebrow}>{eyebrow}</Text>
}

function CheckItem({ label }: CheckItemProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.checkRow}>
      <CheckMark />
      <Text style={looks.checkLabel}>{label}</Text>
    </View>
  )
}

function showCheckList(items: readonly string[], looks: Looks) {
  return (
    <View style={looks.checkList}>
      {items.map(function showCheckItem(item, index) {
        return <CheckItem key={item + index.toString()} label={item} />
      })}
    </View>
  )
}

function showIconPlate(iconLabel: string, looks: Looks) {
  return (
    <View style={looks.iconPlate}>
      <Text style={looks.iconLabel}>{iconLabel}</Text>
    </View>
  )
}

function showStatement(
  section: StatementSection,
  variant: StatementSection['variant'],
  looks: Looks,
) {
  const heading = showHeading(
    {
      eyebrow: section.eyebrow ?? null,
      isCentered: variant != 'callout' && variant != 'offsetIcon',
      supporting: section.supporting,
      title: section.title,
    },
    looks,
  )
  const checks = showCheckList(section.checkItems, looks)
  const price = <Text style={looks.statementPrice}>{section.priceLine}</Text>
  const action = showOptionalButton({
    label: section.actionLabel,
    onPress: section.onPrimaryAction ?? null,
    variant: 'primary',
  })

  switch (variant) {
    case 'simpleIcon':
      return (
        <View style={looks.centeredColumn}>
          {showIconPlate(section.iconLabel, looks)}
          {heading}
          {price}
          {checks}
          {action}
        </View>
      )

    case 'callout':
      return (
        <View style={looks.row}>
          <View style={looks.grow}>
            {heading}
            {checks}
          </View>

          <View style={looks.calloutPlate}>
            <Text style={looks.calloutMark}>{section.iconLabel}</Text>
            {price}
            {action}
          </View>
        </View>
      )

    case 'offsetIcon':
      return (
        <View style={looks.offsetPlate}>
          <View style={looks.offsetIconSlot}>
            {showIconPlate(section.iconLabel, looks)}
          </View>

          <View style={looks.grow}>
            {heading}
            {checks}
            {price}
            {action}
          </View>
        </View>
      )

    case 'abstractAngles':
      return (
        <View style={looks.anglePlate}>
          <View style={looks.angleOne} />
          <View style={looks.angleTwo} />
          {showIconPlate(section.iconLabel, looks)}
          {heading}
          {price}
          {checks}
          {action}
        </View>
      )

    case 'accentLine':
      return (
        <View style={looks.accentPlate}>
          <View style={looks.accentLine} />
          {heading}
          {price}
          {checks}
          {action}
        </View>
      )
  }
}

function showOptionalButton(config: OptionalButtonConfig) {
  const onPress = config.onPress
  const buttonProps = {
    entrance: 'none' as const,
    label: config.label,
    size: 'small' as const,
    variant: config.variant,
  }

  if (onPress == null) {
    return <Button {...buttonProps} />
  }

  return <Button {...buttonProps} onPress={onPress} />
}

function showCheckGroup(group: PricingCheckGroup, looks: Looks) {
  return (
    <View key={group.id} style={looks.checkGroup}>
      <Text style={looks.groupTitle}>{group.title}</Text>
      {group.items.map(function showCheckItem(item, index) {
        return <CheckItem key={item + index.toString()} label={item} />
      })}
    </View>
  )
}

function showDual(section: DualSection, looks: Looks) {
  const heading = showHeading(
    {
      eyebrow: section.eyebrow ?? null,
      isCentered: false,
      supporting: section.supporting,
      title: section.title,
    },
    looks,
  )

  if (section.variant == 'dualActions') {
    return (
      <View style={looks.dualPlate}>
        {heading}
        <View style={looks.actions}>
          {section.actions.map(showActionButton)}
        </View>
      </View>
    )
  }

  return (
    <View style={looks.dualPlate}>
      {heading}
      <View style={looks.row}>
        {section.checkGroups.map(function showGroup(group) {
          return showCheckGroup(group, looks)
        })}
      </View>
      <View style={looks.actions}>{section.actions.map(showActionButton)}</View>
    </View>
  )
}

function showActionButton(action: PricingAction) {
  const onPress = action.onPress
  const buttonProps = {
    entrance: 'none' as const,
    label: action.label,
    size: 'small' as const,
    variant: action.variant,
  }

  if (onPress == null) {
    return <Button key={action.id} {...buttonProps} />
  }

  return <Button key={action.id} {...buttonProps} onPress={onPress} />
}

function showBadge(badge: string | undefined) {
  const isMissing = badge == null

  if (isMissing) {
    return null
  }

  return (
    <Badge entrance="none" variant="secondary">
      {badge}
    </Badge>
  )
}

function showBanner(
  section: BannerLikeSection,
  state: PricingState,
  looks: Looks,
) {
  if (section.variant == 'badges') {
    return (
      <View>
        {showHeading(
          {
            eyebrow: section.eyebrow ?? null,
            isCentered: false,
            supporting: section.supporting,
            title: section.title,
          },
          looks,
        )}
        <View style={looks.planRow}>
          {section.plans.map(function showBadgedPlan(plan) {
            return showPlanCard(
              {
                arrangement: 'compact',
                cycleNote: null,
                isSelected: state.selectedPlanId == plan.id,
                onSelect: state.onSelectPlan,
                plan,
                term: state.term,
              },
              looks,
            )
          })}
        </View>
      </View>
    )
  }

  const plan = section.plans[0]

  if (plan == null) {
    throw new Error('A pricing banner needs a plan')
  }

  return (
    <View style={looks.bannerPlate}>
      <View style={looks.grow}>
        <Text style={looks.bannerMark}>{section.bannerLabel}</Text>
        <Text accessibilityRole="header" style={looks.bannerTitle}>
          {section.title}
        </Text>
        <Text style={looks.bannerSupporting}>{section.supporting}</Text>
      </View>

      <View style={looks.bannerAside}>
        <Text style={looks.bannerPrice}>{pickPlanPrice(plan, state.term)}</Text>
        <Text style={looks.bannerPlanName}>{plan.name}</Text>
        <Button
          entrance="none"
          label={plan.actionLabel}
          onPress={function chooseBannerPlan() {
            state.onSelectPlan(plan.id)
          }}
          size="small"
        />
      </View>
    </View>
  )
}

function showTermToggle(
  terms: readonly PricingTerm[] | null,
  state: PricingState,
  looks: Looks,
) {
  const isMissing = terms == null

  if (isMissing) {
    return null
  }

  return (
    <View style={looks.termRow}>
      {terms.map(function showTerm(termOption) {
        const isSelected = termOption.id == state.term

        return (
          <Pressable
            accessibilityRole="radio"
            accessibilityState={{ selected: isSelected }}
            key={termOption.id}
            onPress={function chooseTerm() {
              state.onChooseTerm(termOption.id)
            }}
            style={
              isSelected
                ? [looks.termPlate, looks.termPlateSelected]
                : looks.termPlate
            }
          >
            <Text
              style={isSelected ? looks.selectedTermLabel : looks.termLabel}
            >
              {termOption.label}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

function pickPlanButtonVariant(config: PlanCardConfig): ButtonVariant {
  if (config.isSelected) {
    return 'secondary'
  }

  if (config.plan.isFeatured == false) {
    return 'outline'
  }

  return 'primary'
}

function showPlanCard(config: PlanCardConfig, looks: Looks) {
  const plateLook = pickCardPlate(config.arrangement, looks)
  const features = config.plan.features.map(
    function showFeature(feature, index) {
      return <CheckItem key={feature + index.toString()} label={feature} />
    },
  )

  return (
    <View
      key={config.plan.id}
      style={[
        looks.planCard,
        plateLook,
        config.isSelected ? looks.planCardSelected : null,
      ]}
    >
      <View style={looks.planHead}>
        <Text style={looks.planName}>{config.plan.name}</Text>
        {showBadge(config.plan.badge)}
      </View>

      <Text style={looks.planDescription}>{config.plan.description}</Text>

      <View style={looks.priceLine}>
        <Text style={looks.planPrice}>
          {pickPlanPrice(config.plan, config.term)}
        </Text>
        {config.cycleNote == null ? null : (
          <Text style={looks.planCycle}>{config.cycleNote}</Text>
        )}
      </View>

      <View style={looks.planFeatures}>{features}</View>

      <Button
        entrance="none"
        label={config.plan.actionLabel}
        onPress={function choosePlan() {
          config.onSelect(config.plan.id)
        }}
        size="small"
        variant={pickPlanButtonVariant(config)}
      />
    </View>
  )
}

function showCardSection(
  section: CardsSection,
  state: PricingState,
  looks: Looks,
) {
  const arrangement = pickCardArrangement(section.variant)
  const activeTerm =
    section.terms == null
      ? null
      : (section.terms.find(function findTerm(term) {
          return term.id == state.term
        }) ?? null)
  const cycleNote = activeTerm == null ? null : activeTerm.note
  const isPaywall = arrangement == 'paywall'

  const cards = section.plans.map(function showPlan(plan) {
    return showPlanCard(
      {
        arrangement,
        cycleNote,
        isSelected: state.selectedPlanId == plan.id,
        onSelect: state.onSelectPlan,
        plan,
        term: state.term,
      },
      looks,
    )
  })

  const secondaryLabel = section.secondaryLabel

  const secondary =
    secondaryLabel == null
      ? null
      : showOptionalButton({
          label: secondaryLabel,
          onPress: section.onSecondaryAction ?? null,
          variant: 'link',
        })

  return (
    <View style={looks.dualPlate}>
      {showHeading(
        {
          eyebrow: section.eyebrow ?? null,
          isCentered: isPaywall || section.variant == 'featuredCards02',
          supporting: section.supporting,
          title: section.title,
        },
        looks,
      )}
      {showTermToggle(section.terms, state, looks)}
      <View style={isPaywall ? looks.paywallColumn : looks.planRow}>
        {cards}
      </View>
      {secondary}
    </View>
  )
}

function showComparison(
  section: ComparisonSection,
  state: PricingState,
  looks: Looks,
) {
  const featuredIndex = section.plans.findIndex(function findFeatured(plan) {
    return plan.isFeatured == true
  })

  const headerCells = section.plans.map(function showHeaderCell(plan) {
    return (
      <View key={plan.id} style={looks.tableHeadCell}>
        <Text style={looks.tablePlanName}>{plan.name}</Text>
        <Text style={looks.tablePlanPrice}>
          {pickPlanPrice(plan, state.term)}
        </Text>
      </View>
    )
  })

  const rows = section.rows.map(function showRow(row) {
    const values = row.values.map(function showValue(value, index) {
      const textLook =
        index == featuredIndex
          ? [looks.tableValue, looks.tableValueEmphasis]
          : looks.tableValue

      return (
        <Text key={row.id + index.toString()} style={textLook}>
          {value}
        </Text>
      )
    })

    return (
      <View key={row.id} style={looks.tableRow}>
        <View style={looks.tableLabelCell}>
          <Text style={looks.tableRowLabel}>{row.label}</Text>
        </View>
        {values}
      </View>
    )
  })

  const planButtons = section.plans.map(function showPlanButton(plan) {
    return (
      <Button
        entrance="none"
        key={plan.id}
        label={plan.actionLabel}
        onPress={function chooseComparisonPlan() {
          state.onSelectPlan(plan.id)
        }}
        size="small"
        variant={state.selectedPlanId == plan.id ? 'secondary' : 'outline'}
      />
    )
  })

  return (
    <View>
      {showHeading(
        {
          eyebrow: section.eyebrow ?? null,
          isCentered: false,
          supporting: section.supporting,
          title: section.title,
        },
        looks,
      )}
      {showTermToggle(section.terms, state, looks)}
      <View style={looks.table}>
        <View style={looks.tableHead}>
          <View style={looks.tableLabelCell} />
          {headerCells}
        </View>
        {rows}
      </View>
      <View style={looks.actions}>{planButtons}</View>
    </View>
  )
}

export function MarketingPricingSections(
  section: MarketingPricingSectionsProps,
) {
  const looks = useLooks(describeLooks)
  const [term, setTerm] = useState<PricingTermId>(
    section.defaultTerm ?? 'monthly',
  )
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null)

  function handleSelectPlan(planId: string) {
    setSelectedPlanId(planId)

    const callback = section.onSelectPlan

    if (callback != null) {
      callback(planId)
    }
  }

  const state: PricingState = {
    onChooseTerm: setTerm,
    onSelectPlan: handleSelectPlan,
    selectedPlanId,
    term,
  }
  const toneLook = pickToneLook(section.tone, looks)

  return (
    <View style={[looks.section, toneLook, section.style]}>
      {showSection(section, state, looks)}
    </View>
  )
}

const ROW_DIRECTION = 'row' as const
const CENTER_ALIGN = 'center' as const
const STRONG_WEIGHT = '600' as const
const MEDIUM_WEIGHT = '500' as const
const sectionMaxWidth = 960
const cardBasis = 200
const paywallWidth = 300
const iconPlateSide = 48
const angleSide = 120
const accentHeight = 4
const borderWidth = 1
const featuredBorderWidth = 2

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    section: {
      width: '100%',
      maxWidth: sectionMaxWidth,
      padding: theme.dialogPadding,
      borderWidth,
      borderColor: theme.border,
      borderRadius: theme.radiusLarge,
      backgroundColor: theme.card,
      gap: theme.dialogGap,
    },
    brand: {
      borderColor: theme.primary,
      backgroundColor: theme.secondary,
    },
    heading: {
      gap: theme.captionGap,
    },
    centeredColumn: {
      alignItems: CENTER_ALIGN,
      gap: theme.dialogGap,
    },
    centeredTitle: {
      color: theme.foreground,
      fontSize: theme.pageTitleSize,
      fontWeight: STRONG_WEIGHT,
      textAlign: CENTER_ALIGN,
    },
    centeredSupporting: {
      color: theme.mutedForeground,
      fontSize: theme.bodySize,
      textAlign: CENTER_ALIGN,
    },
    title: {
      color: theme.foreground,
      fontSize: theme.pageTitleSize,
      fontWeight: STRONG_WEIGHT,
    },
    supporting: {
      color: theme.mutedForeground,
      fontSize: theme.bodySize,
      lineHeight: 22,
    },
    eyebrow: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      fontWeight: MEDIUM_WEIGHT,
      letterSpacing: 1,
      textTransform: 'uppercase',
    },
    row: {
      flexDirection: ROW_DIRECTION,
      alignItems: 'flex-start',
      gap: theme.dialogGap,
    },
    grow: {
      flexGrow: 1,
      flexShrink: 1,
      gap: theme.dialogGap,
    },
    checkList: {
      gap: theme.actionGap,
    },
    checkRow: {
      flexDirection: ROW_DIRECTION,
      alignItems: CENTER_ALIGN,
      gap: theme.actionGap,
    },
    checkLabel: {
      color: theme.foreground,
      fontSize: theme.labelSize,
    },
    iconPlate: {
      width: iconPlateSide,
      height: iconPlateSide,
      alignItems: CENTER_ALIGN,
      justifyContent: CENTER_ALIGN,
      borderWidth,
      borderColor: theme.border,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.card,
    },
    iconLabel: {
      color: theme.foreground,
      fontSize: theme.titleSize,
      fontWeight: STRONG_WEIGHT,
    },
    statementPrice: {
      color: theme.foreground,
      fontSize: theme.titleSize,
      fontWeight: STRONG_WEIGHT,
    },
    calloutPlate: {
      width: 220,
      padding: theme.dialogGap,
      borderWidth,
      borderColor: theme.border,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.card,
      gap: theme.actionGap,
    },
    calloutMark: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      fontWeight: MEDIUM_WEIGHT,
    },
    offsetPlate: {
      flexDirection: ROW_DIRECTION,
      gap: theme.dialogGap,
    },
    offsetIconSlot: {
      marginTop: theme.dialogPadding,
    },
    anglePlate: {
      position: 'relative',
      overflow: 'hidden',
      alignItems: CENTER_ALIGN,
      paddingVertical: theme.dialogPadding * 2,
      gap: theme.dialogGap,
    },
    angleOne: {
      position: 'absolute',
      top: -angleSide / 2,
      left: -angleSide / 3,
      width: angleSide,
      height: angleSide,
      transform: [{ rotate: '28deg' }],
      backgroundColor: theme.border,
    },
    angleTwo: {
      position: 'absolute',
      right: -angleSide / 3,
      bottom: -angleSide / 2,
      width: angleSide,
      height: angleSide,
      transform: [{ rotate: '28deg' }],
      backgroundColor: theme.border,
    },
    accentPlate: {
      gap: theme.dialogGap,
    },
    accentLine: {
      width: 64,
      height: accentHeight,
      borderRadius: accentHeight / 2,
      backgroundColor: theme.primary,
    },
    dualPlate: {
      gap: theme.dialogGap,
    },
    checkGroup: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: cardBasis,
      padding: theme.dialogGap,
      borderWidth,
      borderColor: theme.border,
      borderRadius: theme.radiusMedium,
      gap: theme.actionGap,
    },
    groupTitle: {
      color: theme.foreground,
      fontSize: theme.titleSize,
      fontWeight: STRONG_WEIGHT,
    },
    actions: {
      flexDirection: ROW_DIRECTION,
      flexWrap: 'wrap',
      alignItems: CENTER_ALIGN,
      gap: theme.actionGap,
    },
    bannerPlate: {
      flexDirection: ROW_DIRECTION,
      alignItems: CENTER_ALIGN,
      gap: theme.dialogGap,
      padding: theme.dialogGap,
      borderWidth,
      borderColor: theme.primary,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.secondary,
    },
    bannerMark: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      fontWeight: MEDIUM_WEIGHT,
    },
    bannerTitle: {
      color: theme.foreground,
      fontSize: theme.titleSize,
      fontWeight: STRONG_WEIGHT,
    },
    bannerSupporting: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    bannerAside: {
      width: 200,
      gap: theme.actionGap,
    },
    bannerPrice: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    bannerPlanName: {
      color: theme.foreground,
      fontSize: theme.titleSize,
      fontWeight: STRONG_WEIGHT,
    },
    termRow: {
      flexDirection: ROW_DIRECTION,
      alignSelf: 'flex-start',
      gap: theme.actionGap,
      padding: theme.switchInset,
      borderWidth,
      borderColor: theme.border,
      borderRadius: theme.controlHeight,
    },
    termPlate: {
      paddingHorizontal: theme.buttonPaddingSmall,
      paddingVertical: theme.switchInset,
      borderRadius: theme.controlHeight,
    },
    termPlateSelected: {
      backgroundColor: theme.primary,
    },
    termLabel: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      fontWeight: MEDIUM_WEIGHT,
    },
    selectedTermLabel: {
      color: theme.primaryForeground,
      fontSize: theme.labelSize,
      fontWeight: MEDIUM_WEIGHT,
    },
    planRow: {
      flexDirection: ROW_DIRECTION,
      flexWrap: 'wrap',
      alignItems: 'stretch',
      gap: theme.dialogGap,
    },
    planCard: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: cardBasis,
      gap: theme.actionGap,
      padding: theme.dialogGap,
      borderRadius: theme.radiusMedium,
    },
    cardPlain: {
      borderWidth: 0,
      paddingHorizontal: 0,
    },
    cardBordered: {
      borderWidth,
      borderColor: theme.border,
      backgroundColor: theme.card,
    },
    cardCompact: {
      borderWidth,
      borderColor: theme.border,
      backgroundColor: theme.secondary,
      padding: theme.buttonPaddingHorizontal,
    },
    cardFeatured: {
      borderWidth: featuredBorderWidth,
      borderColor: theme.primary,
      backgroundColor: theme.secondary,
      padding: theme.dialogPadding,
    },
    cardPaywall: {
      // In the paywall column the row basis would become a fixed height.
      flexGrow: 0,
      flexShrink: 0,
      flexBasis: 'auto',
      width: paywallWidth,
      maxWidth: '100%',
      alignSelf: CENTER_ALIGN,
      borderWidth,
      borderColor: theme.primary,
      backgroundColor: theme.card,
      gap: theme.dialogGap,
    },
    planCardSelected: {
      borderColor: theme.ring,
    },
    paywallColumn: {
      alignItems: CENTER_ALIGN,
      gap: theme.dialogGap,
    },
    planHead: {
      flexDirection: ROW_DIRECTION,
      flexWrap: 'wrap',
      alignItems: CENTER_ALIGN,
      gap: theme.actionGap,
    },
    planName: {
      color: theme.foreground,
      fontSize: theme.titleSize,
      fontWeight: STRONG_WEIGHT,
    },
    planDescription: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    priceLine: {
      gap: theme.switchInset,
    },
    planPrice: {
      color: theme.foreground,
      fontSize: theme.pageTitleSize,
      fontWeight: STRONG_WEIGHT,
    },
    planCycle: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    planFeatures: {
      flexGrow: 1,
      gap: theme.actionGap,
      marginBottom: theme.actionGap,
    },
    table: {
      borderWidth,
      borderColor: theme.border,
      borderRadius: theme.radiusMedium,
      overflow: 'hidden',
    },
    tableHead: {
      flexDirection: ROW_DIRECTION,
      backgroundColor: theme.secondary,
    },
    tableRow: {
      flexDirection: ROW_DIRECTION,
      borderTopWidth: borderWidth,
      borderColor: theme.border,
    },
    tableLabelCell: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: cardBasis,
      padding: theme.buttonPaddingHorizontal,
    },
    tableHeadCell: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: cardBasis,
      padding: theme.buttonPaddingHorizontal,
      gap: theme.switchInset,
    },
    tablePlanName: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: STRONG_WEIGHT,
    },
    tablePlanPrice: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    tableRowLabel: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    tableValue: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: cardBasis,
      padding: theme.buttonPaddingHorizontal,
      color: theme.foreground,
      fontSize: theme.labelSize,
    },
    tableValueEmphasis: {
      color: theme.foreground,
      fontWeight: STRONG_WEIGHT,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

export function pickPlanPrice(plan: PricingPlan, term: PricingTermId): string {
  const isYearly = term == 'yearly'

  if (isYearly) {
    return plan.yearlyPrice
  }

  return plan.monthlyPrice
}

function pickToneLook(
  tone: PricingTone | undefined,
  looks: Looks,
): StyleProp<ViewStyle> {
  const isBrand = tone == 'brand'

  if (isBrand) {
    return looks.brand
  }

  return null
}

function pickCardPlate(
  arrangement: CardArrangement,
  looks: Looks,
): StyleProp<ViewStyle> {
  switch (arrangement) {
    case 'plain':
      return looks.cardPlain

    case 'bordered':
      return looks.cardBordered

    case 'compact':
      return looks.cardCompact

    case 'featured':
      return looks.cardFeatured

    case 'paywall':
      return looks.cardPaywall
  }
}

function pickCardArrangement(
  variant: CardsSection['variant'],
): CardArrangement {
  switch (variant) {
    case 'primaryCards01':
      return 'bordered'

    case 'primaryCards02':
      return 'featured'

    case 'simpleCards01':
      return 'plain'

    case 'simpleCards02':
      return 'bordered'

    case 'simpleCards03':
      return 'compact'

    case 'simpleCards04':
      return 'compact'

    case 'featuredCards01':
      return 'featured'

    case 'featuredCards02':
      return 'featured'

    case 'featuredCards03':
      return 'bordered'

    case 'featuredCards04':
      return 'featured'

    case 'mobilePaywall':
      return 'paywall'
  }
}

function showSection(
  section: MarketingPricingSectionsProps,
  state: PricingState,
  looks: Looks,
) {
  switch (section.variant) {
    case 'simpleIcon':
    case 'callout':
    case 'offsetIcon':
    case 'abstractAngles':
    case 'accentLine':
      return showStatement(section, section.variant, looks)

    case 'dualCheck':
    case 'dualActions':
      return showDual(section, looks)

    case 'banner':
    case 'badges':
      return showBanner(section, state, looks)

    case 'primaryCards01':
    case 'primaryCards02':
    case 'simpleCards01':
    case 'simpleCards02':
    case 'simpleCards03':
    case 'simpleCards04':
    case 'featuredCards01':
    case 'featuredCards02':
    case 'featuredCards03':
    case 'featuredCards04':
    case 'mobilePaywall':
      return showCardSection(section, state, looks)

    case 'comparison01':
    case 'comparison02':
      return showComparison(section, state, looks)
  }
}

prepareLooks(describeLooks)
