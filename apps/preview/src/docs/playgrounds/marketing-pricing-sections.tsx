import {
  MarketingPricingSections,
  type MarketingPricingSectionsProps,
} from 'base-native/marketing-pricing-sections'

import copy from '@/copy/marketing-pricing-sections.json'

import { createPlayground } from '../playground-section/playground'

type PlanSectionProps = Extract<
  MarketingPricingSectionsProps,
  { terms: unknown }
>

const terms: PlanSectionProps['terms'] = [
  { id: 'monthly', ...copy.showcase.monthly },
  { id: 'yearly', ...copy.showcase.yearly },
]

// The other layouts need their own data, so only the plan cards are offered.
const CARD_LAYOUTS = [
  'primaryCards01',
  'primaryCards02',
  'simpleCards01',
  'simpleCards02',
  'simpleCards03',
  'simpleCards04',
  'featuredCards01',
  'featuredCards02',
  'featuredCards03',
  'featuredCards04',
  'mobilePaywall',
]

const OTHER_LAYOUT_SETTINGS = [
  'actionLabel',
  'iconLabel',
  'priceLine',
  'bannerLabel',
]

const cardRows = copy.api.filter(function isUsedByPlanCards(row) {
  return OTHER_LAYOUT_SETTINGS.includes(row.name) == false
})

export const marketingPricingSectionsPlayground =
  createPlayground<PlanSectionProps>({
    control: MarketingPricingSections,
    apiRows: cardRows,
    importsByPath: {
      'base-native/marketing-pricing-sections': { MarketingPricingSections },
    },
    start: (
      <MarketingPricingSections
        layout="primaryCards01"
        title={copy.showcase.title}
        description={copy.showcase.description}
        plans={copy.showcase.plans}
        terms={terms}
      />
    ),
    kinds: { layout: { type: 'choice', choices: CARD_LAYOUTS } },
    dataTypes: { terms: 'PricingTerm[]' },
    isWide: true,
  })
