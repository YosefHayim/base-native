import { MarketingPricingSections } from 'base-native/marketing-pricing-sections'

import copy from '@/copy/marketing-pricing-sections.json'

import { FittedSample } from './sample-frame'

export function MarketingPricingSectionsSample() {
  return (
    <FittedSample
      sampleHeight={pricingSampleHeight}
      sampleWidth={pricingSampleWidth}
    >
      <MarketingPricingSections
        plans={shownPlans}
        supporting={copy.simpleCards02Supporting}
        terms={null}
        title={copy.simpleCards02Title}
        variant="simpleCards02"
      />
    </FittedSample>
  )
}

const shownPlans = [copy.planStarter, copy.planStudio]
const pricingSampleWidth = 500
const pricingSampleHeight = 353
