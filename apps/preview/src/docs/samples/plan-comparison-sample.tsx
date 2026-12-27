import { PlanComparison } from 'base-native/plan-comparison'

import copy from '@/copy/plan-comparison.json'

import { FittedSample } from './sample-frame'

export function PlanComparisonSample() {
  return (
    <FittedSample sampleHeight={204} sampleWidth={280}>
      <PlanComparison
        defaultValue={copy.startPlan}
        entrance="none"
        features={copy.sampleFeatures}
        label={copy.sampleLabel}
        plans={copy.samplePlans}
      />
    </FittedSample>
  )
}
