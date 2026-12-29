import { PlanComparison } from 'touchmade/plan-comparison'

import copy from '@/copy/plan-comparison.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function PlanComparisonPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.sizeNote} title={copy.sizeTitle}>
        <SampleCase api={copy.wideApi} name={copy.wideName} span="full">
          <PlanComparison
            defaultValue={copy.wideStart}
            features={copy.wideFeatures}
            label={copy.wideLabel}
            plans={copy.widePlans}
          />
        </SampleCase>

        <SampleCase api={copy.twoApi} name={copy.twoName} span="half">
          <PlanComparison
            words={{ onlyDifferences: copy.twoDifferences }}
            features={copy.twoFeatures}
            label={copy.twoLabel}
            plans={copy.twoPlans}
          />
        </SampleCase>

        <SampleCase
          api={copy.differentApi}
          name={copy.differentName}
          span="half"
        >
          <PlanComparison
            defaultDifferencesOnly
            features={copy.features}
            label={copy.showcaseLabel}
            plans={copy.plans}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
