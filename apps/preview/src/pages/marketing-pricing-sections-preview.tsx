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
      supporting: copy.simpleIconSupporting,
      title: copy.simpleIconTitle,
      variant: 'simpleIcon',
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
      supporting: copy.calloutSupporting,
      title: copy.calloutTitle,
      variant: 'callout',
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
      supporting: copy.offsetIconSupporting,
      title: copy.offsetIconTitle,
      variant: 'offsetIcon',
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
      supporting: copy.abstractAnglesSupporting,
      title: copy.abstractAnglesTitle,
      tone: 'brand',
      variant: 'abstractAngles',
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
      supporting: copy.accentLineSupporting,
      title: copy.accentLineTitle,
      variant: 'accentLine',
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
      supporting: copy.dualCheckSupporting,
      title: copy.dualCheckTitle,
      variant: 'dualCheck',
    },
  },
  {
    api: copy.dualActionsApi,
    name: copy.dualActionsName,
    section: {
      actions: DUAL_ACTION_BUTTONS,
      supporting: copy.dualActionsSupporting,
      title: copy.dualActionsTitle,
      variant: 'dualActions',
    },
  },
  {
    api: copy.bannerApi,
    name: copy.bannerName,
    section: {
      bannerLabel: copy.bannerLabel,
      plans: [copy.planStudio],
      supporting: copy.bannerSupporting,
      title: copy.bannerTitle,
      tone: 'brand',
      variant: 'banner',
    },
  },
  {
    api: copy.badgesApi,
    name: copy.badgesName,
    section: {
      plans: [copy.planStarter, copy.planStudio, copy.planScale],
      supporting: copy.badgesSupporting,
      title: copy.badgesTitle,
      variant: 'badges',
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
      supporting: copy.primaryCards01Supporting,
      terms: TERMS,
      title: copy.primaryCards01Title,
      variant: 'primaryCards01',
    },
  },
  {
    api: copy.primaryCards02Api,
    name: copy.primaryCards02Name,
    section: {
      defaultTerm: 'yearly',
      plans: [copy.planStarter, copy.planStudio, copy.planScale],
      supporting: copy.primaryCards02Supporting,
      terms: TERMS,
      title: copy.primaryCards02Title,
      variant: 'primaryCards02',
    },
  },
  {
    api: copy.simpleCards01Api,
    name: copy.simpleCards01Name,
    section: {
      plans: [copy.planFree, copy.planStarter, copy.planStudio],
      supporting: copy.simpleCards01Supporting,
      terms: null,
      title: copy.simpleCards01Title,
      variant: 'simpleCards01',
    },
  },
  {
    api: copy.simpleCards02Api,
    name: copy.simpleCards02Name,
    section: {
      plans: [copy.planStarter, copy.planStudio, copy.planScale],
      supporting: copy.simpleCards02Supporting,
      terms: TERMS,
      title: copy.simpleCards02Title,
      variant: 'simpleCards02',
    },
  },
  {
    api: copy.simpleCards03Api,
    name: copy.simpleCards03Name,
    section: {
      plans: [copy.planFree, copy.planStarter, copy.planStudio],
      supporting: copy.simpleCards03Supporting,
      terms: null,
      title: copy.simpleCards03Title,
      variant: 'simpleCards03',
    },
  },
  {
    api: copy.simpleCards04Api,
    name: copy.simpleCards04Name,
    section: {
      plans: [copy.planStarterTag, copy.planStudio, copy.planScaleTag],
      supporting: copy.simpleCards04Supporting,
      terms: TERMS,
      title: copy.simpleCards04Title,
      variant: 'simpleCards04',
    },
  },
  {
    api: copy.featuredCards01Api,
    name: copy.featuredCards01Name,
    section: {
      plans: [copy.planStarter, copy.planStudio, copy.planScale],
      supporting: copy.featuredCards01Supporting,
      terms: TERMS,
      title: copy.featuredCards01Title,
      variant: 'featuredCards01',
    },
  },
  {
    api: copy.featuredCards02Api,
    name: copy.featuredCards02Name,
    section: {
      plans: [copy.planStarter, copy.planStudio, copy.planScale],
      supporting: copy.featuredCards02Supporting,
      terms: TERMS,
      title: copy.featuredCards02Title,
      tone: 'brand',
      variant: 'featuredCards02',
    },
  },
  {
    api: copy.featuredCards03Api,
    name: copy.featuredCards03Name,
    section: {
      plans: [copy.planFree, copy.planStudio, copy.planScale],
      supporting: copy.featuredCards03Supporting,
      terms: null,
      title: copy.featuredCards03Title,
      variant: 'featuredCards03',
    },
  },
  {
    api: copy.featuredCards04Api,
    name: copy.featuredCards04Name,
    section: {
      plans: [copy.planStudio, copy.planScale],
      supporting: copy.featuredCards04Supporting,
      terms: TERMS,
      title: copy.featuredCards04Title,
      tone: 'brand',
      variant: 'featuredCards04',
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
      supporting: copy.comparison01Supporting,
      terms: TERMS,
      title: copy.comparison01Title,
      variant: 'comparison01',
    },
  },
  {
    api: copy.comparison02Api,
    name: copy.comparison02Name,
    section: {
      plans: [copy.planFree, copy.planStudio, copy.planScale],
      rows: copy.comparison02Rows,
      supporting: copy.comparison02Supporting,
      terms: TERMS,
      title: copy.comparison02Title,
      variant: 'comparison02',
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
      supporting: copy.paywallSupporting,
      terms: null,
      title: copy.paywallTitle,
      tone: 'brand',
      variant: 'mobilePaywall',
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
