import { PlanComparison } from 'touchmade/plan-comparison'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import copy from './words.json'

export function PlanComparisonCardPicture() {
  return (
    <FittedCardPicture cardPictureHeight={204} cardPictureWidth={280}>
      <PlanComparison
        defaultValue={copy.startPlan}
        entrance="none"
        features={copy.sampleFeatures}
        label={copy.sampleLabel}
        plans={copy.samplePlans}
      />
    </FittedCardPicture>
  )
}
