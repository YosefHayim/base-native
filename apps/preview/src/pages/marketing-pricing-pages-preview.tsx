import {
  MarketingPricingPages,
  type MarketingPricingPageVariant,
  type PricingPagesWords,
} from 'base-native/marketing-pricing-pages'

import copy from '@/copy/marketing-pricing-pages.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface PricingVariation {
  api: string
  name: string
  variant: MarketingPricingPageVariant
}

const words: PricingPagesWords = copy

const variations: readonly PricingVariation[] = [
  {
    api: copy.simpleApi,
    name: copy.simpleName,
    variant: 'simple',
  },
  {
    api: copy.featuredApi,
    name: copy.featuredName,
    variant: 'featured',
  },
  {
    api: copy.billingApi,
    name: copy.billingName,
    variant: 'billing',
  },
  {
    api: copy.comparisonApi,
    name: copy.comparisonName,
    variant: 'comparison',
  },
  {
    api: copy.addOnsApi,
    name: copy.addOnsName,
    variant: 'addOns',
  },
  {
    api: copy.faqApi,
    name: copy.faqName,
    variant: 'faq',
  },
  {
    api: copy.calloutApi,
    name: copy.calloutName,
    variant: 'callout',
  },
  {
    api: copy.brandedApi,
    name: copy.brandedName,
    variant: 'branded',
  },
  {
    api: copy.paywallApi,
    name: copy.paywallName,
    variant: 'paywall',
  },
  {
    api: copy.enterpriseApi,
    name: copy.enterpriseName,
    variant: 'enterprise',
  },
]

function showVariation(variation: PricingVariation) {
  return (
    <SampleCase
      key={variation.name}
      api={variation.api}
      name={variation.name}
      span="full"
    >
      <MarketingPricingPages
        entrance="none"
        variant={variation.variant}
        words={words}
      />
    </SampleCase>
  )
}

export function MarketingPricingPagesPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.boardNote} title={copy.boardTitle}>
        {variations.map(showVariation)}
      </SampleGroup>
    </SampleBoard>
  )
}
