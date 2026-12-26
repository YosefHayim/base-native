import {
  MarketingPricingSections,
  type MarketingPricingSectionsProps,
  type PricingAction,
  type PricingTerm,
} from 'base-native/marketing-pricing-sections'
import copy from '@/copy/marketing-pricing-sections.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface PricingSample {
  api: string
  name: string
  section: MarketingPricingSectionsProps
}

const TERMS: readonly PricingTerm[] = [
  {
    id: 'monthly',
    label: copy.monthlyLabel,
    note: copy.monthlyNote,
  },
  {
    id: 'yearly',
    label: copy.yearlyLabel,
    note: copy.yearlyNote,
  },
]

const DUAL_CHECK_ACTIONS: readonly PricingAction[] = [
  {
    id: 'compare',
    label: copy.dualCheckCompare,
    variant: 'primary',
  },
  {
    id: 'talk',
    label: copy.dualCheckTalk,
    variant: 'outline',
  },
]

const DUAL_ACTION_BUTTONS: readonly PricingAction[] = [
  {
    id: 'table',
    label: copy.dualActionsCompare,
    variant: 'primary',
  },
  {
    id: 'question',
    label: copy.dualActionsTalk,
    variant: 'outline',
  },
]

const STATEMENT_SAMPLES: readonly PricingSample[] = [
  {
    api: copy.simpleIconApi,
    name: copy.simpleIconName,
    section: {
      actionLabel: copy.simpleIconAction,
      checkItems: copy.simpleIconCheckItems,
      iconLabel: copy.simpleIconGlyph,
      priceLine: copy.simpleIconPrice,
      description: copy.simpleIconSupporting,
      title: copy.simpleIconTitle,
      layout: 'simpleIcon',
    },
  },
  {
    api: copy.calloutApi,
    name: copy.calloutName,
    section: {
      actionLabel: copy.calloutAction,
      checkItems: copy.calloutCheckItems,
      iconLabel: copy.calloutGlyph,
      priceLine: copy.calloutPrice,
      description: copy.calloutSupporting,
      title: copy.calloutTitle,
      layout: 'callout',
    },
  },
  {
    api: copy.offsetIconApi,
    name: copy.offsetIconName,
    section: {
      actionLabel: copy.offsetIconAction,
      checkItems: copy.offsetIconCheckItems,
      iconLabel: copy.offsetIconGlyph,
      priceLine: copy.offsetIconPrice,
      description: copy.offsetIconSupporting,
      title: copy.offsetIconTitle,
      layout: 'offsetIcon',
    },
  },
  {
    api: copy.abstractAnglesApi,
    name: copy.abstractAnglesName,
    section: {
      actionLabel: copy.abstractAnglesAction,
      checkItems: copy.abstractAnglesCheckItems,
      iconLabel: copy.abstractAnglesGlyph,
      priceLine: copy.abstractAnglesPrice,
      description: copy.abstractAnglesSupporting,
      title: copy.abstractAnglesTitle,
      variant: 'brand',
      layout: 'abstractAngles',
    },
  },
  {
    api: copy.accentLineApi,
    name: copy.accentLineName,
    section: {
      actionLabel: copy.accentLineAction,
      checkItems: copy.accentLineCheckItems,
      iconLabel: copy.accentLineGlyph,
      priceLine: copy.accentLinePrice,
      description: copy.accentLineSupporting,
      title: copy.accentLineTitle,
      layout: 'accentLine',
    },
  },
]

const LAYOUT_SAMPLES: readonly PricingSample[] = [
  {
    api: copy.dualCheckApi,
    name: copy.dualCheckName,
    section: {
      actions: DUAL_CHECK_ACTIONS,
      checkGroups: copy.dualCheckGroups,
      description: copy.dualCheckSupporting,
      title: copy.dualCheckTitle,
      layout: 'dualCheck',
    },
  },
  {
    api: copy.dualActionsApi,
    name: copy.dualActionsName,
    section: {
      actions: DUAL_ACTION_BUTTONS,
      description: copy.dualActionsSupporting,
      title: copy.dualActionsTitle,
      layout: 'dualActions',
    },
  },
  {
    api: copy.bannerApi,
    name: copy.bannerName,
    section: {
      bannerLabel: copy.bannerLabel,
      plans: [copy.planStudio],
      description: copy.bannerSupporting,
      title: copy.bannerTitle,
      variant: 'brand',
      layout: 'banner',
    },
  },
  {
    api: copy.badgesApi,
    name: copy.badgesName,
    section: {
      plans: [copy.planStarter, copy.planStudio, copy.planScale],
      description: copy.badgesSupporting,
      title: copy.badgesTitle,
      layout: 'badges',
    },
  },
]

const CARD_SAMPLES: readonly PricingSample[] = [
  {
    api: copy.primaryCards01Api,
    name: copy.primaryCards01Name,
    section: {
      eyebrow: copy.primaryCards01Eyebrow,
      plans: [copy.planFree, copy.planStarter, copy.planStudio],
      description: copy.primaryCards01Supporting,
      terms: TERMS,
      title: copy.primaryCards01Title,
      layout: 'primaryCards01',
    },
  },
  {
    api: copy.primaryCards02Api,
    name: copy.primaryCards02Name,
    section: {
      defaultTerm: 'yearly',
      plans: [copy.planStarter, copy.planStudio, copy.planScale],
      description: copy.primaryCards02Supporting,
      terms: TERMS,
      title: copy.primaryCards02Title,
      layout: 'primaryCards02',
    },
  },
  {
    api: copy.simpleCards01Api,
    name: copy.simpleCards01Name,
    section: {
      plans: [copy.planFree, copy.planStarter, copy.planStudio],
      description: copy.simpleCards01Supporting,
      terms: null,
      title: copy.simpleCards01Title,
      layout: 'simpleCards01',
    },
  },
  {
    api: copy.simpleCards02Api,
    name: copy.simpleCards02Name,
    section: {
      plans: [copy.planStarter, copy.planStudio, copy.planScale],
      description: copy.simpleCards02Supporting,
      terms: TERMS,
      title: copy.simpleCards02Title,
      layout: 'simpleCards02',
    },
  },
  {
    api: copy.simpleCards03Api,
    name: copy.simpleCards03Name,
    section: {
      plans: [copy.planFree, copy.planStarter, copy.planStudio],
      description: copy.simpleCards03Supporting,
      terms: null,
      title: copy.simpleCards03Title,
      layout: 'simpleCards03',
    },
  },
  {
    api: copy.simpleCards04Api,
    name: copy.simpleCards04Name,
    section: {
      plans: [copy.planStarterTag, copy.planStudio, copy.planScaleTag],
      description: copy.simpleCards04Supporting,
      terms: TERMS,
      title: copy.simpleCards04Title,
      layout: 'simpleCards04',
    },
  },
  {
    api: copy.featuredCards01Api,
    name: copy.featuredCards01Name,
    section: {
      plans: [copy.planStarter, copy.planStudio, copy.planScale],
      description: copy.featuredCards01Supporting,
      terms: TERMS,
      title: copy.featuredCards01Title,
      layout: 'featuredCards01',
    },
  },
  {
    api: copy.featuredCards02Api,
    name: copy.featuredCards02Name,
    section: {
      plans: [copy.planStarter, copy.planStudio, copy.planScale],
      description: copy.featuredCards02Supporting,
      terms: TERMS,
      title: copy.featuredCards02Title,
      variant: 'brand',
      layout: 'featuredCards02',
    },
  },
  {
    api: copy.featuredCards03Api,
    name: copy.featuredCards03Name,
    section: {
      plans: [copy.planFree, copy.planStudio, copy.planScale],
      description: copy.featuredCards03Supporting,
      terms: null,
      title: copy.featuredCards03Title,
      layout: 'featuredCards03',
    },
  },
  {
    api: copy.featuredCards04Api,
    name: copy.featuredCards04Name,
    section: {
      plans: [copy.planStudio, copy.planScale],
      description: copy.featuredCards04Supporting,
      terms: TERMS,
      title: copy.featuredCards04Title,
      variant: 'brand',
      layout: 'featuredCards04',
    },
  },
]

const COMPARISON_SAMPLES: readonly PricingSample[] = [
  {
    api: copy.comparison01Api,
    name: copy.comparison01Name,
    section: {
      plans: [copy.planStarter, copy.planStudio],
      rows: copy.comparison01Rows,
      description: copy.comparison01Supporting,
      terms: TERMS,
      title: copy.comparison01Title,
      layout: 'comparison01',
    },
  },
  {
    api: copy.comparison02Api,
    name: copy.comparison02Name,
    section: {
      plans: [copy.planFree, copy.planStudio, copy.planScale],
      rows: copy.comparison02Rows,
      description: copy.comparison02Supporting,
      terms: TERMS,
      title: copy.comparison02Title,
      layout: 'comparison02',
    },
  },
]

const PAYWALL_SAMPLES: readonly PricingSample[] = [
  {
    api: copy.mobilePaywallApi,
    name: copy.mobilePaywallName,
    section: {
      plans: [copy.planPaywall],
      secondaryLabel: copy.paywallSecondary,
      description: copy.paywallSupporting,
      terms: null,
      title: copy.paywallTitle,
      variant: 'brand',
      layout: 'mobilePaywall',
    },
  },
]

function showPricingSample(sample: PricingSample) {
  return (
    <SampleCase
      api={sample.api}
      key={sample.name}
      name={sample.name}
      span="full"
    >
      <MarketingPricingSections {...sample.section} />
    </SampleCase>
  )
}

export function MarketingPricingSectionsPreview() {
  return (
    <SampleBoard>
      <SampleGroup
        note={copy.statementCasesNote}
        title={copy.statementCasesTitle}
      >
        {STATEMENT_SAMPLES.map(showPricingSample)}
      </SampleGroup>

      <SampleGroup note={copy.layoutCasesNote} title={copy.layoutCasesTitle}>
        {LAYOUT_SAMPLES.map(showPricingSample)}
      </SampleGroup>

      <SampleGroup note={copy.cardCasesNote} title={copy.cardCasesTitle}>
        {CARD_SAMPLES.map(showPricingSample)}
      </SampleGroup>

      <SampleGroup
        note={copy.comparisonCasesNote}
        title={copy.comparisonCasesTitle}
      >
        {COMPARISON_SAMPLES.map(showPricingSample)}
      </SampleGroup>

      <SampleGroup note={copy.paywallCasesNote} title={copy.paywallCasesTitle}>
        {PAYWALL_SAMPLES.map(showPricingSample)}
      </SampleGroup>
    </SampleBoard>
  )
}
