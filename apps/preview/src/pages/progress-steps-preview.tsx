import {
  type ProgressStep,
  ProgressSteps,
  type ProgressStepsLayout,
} from 'base-native/progress-steps'
import copy from '@/copy/progress-steps.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const sampleSteps: readonly ProgressStep[] = copy.steps

interface ProgressStepsSample {
  api: string
  layout: ProgressStepsLayout
  name: string
}

const PROGRESS_STEPS_SAMPLES: readonly ProgressStepsSample[] = [
  {
    api: copy.horizontalApi,
    layout: 'horizontal',
    name: copy.horizontal,
  },
  {
    api: copy.horizontalIconsApi,
    layout: 'horizontalIcons',
    name: copy.horizontalIcons,
  },
  { api: copy.verticalApi, layout: 'vertical', name: copy.vertical },
  {
    api: copy.verticalMinimalApi,
    layout: 'verticalMinimal',
    name: copy.verticalMinimal,
  },
]

function showProgressStepsSample(sample: ProgressStepsSample) {
  return (
    <SampleCase
      key={sample.layout}
      api={sample.api}
      name={sample.name}
      span="full"
    >
      <ProgressSteps
        completeMark={copy.completeMark}
        currentLead={copy.currentLead}
        entrance="none"
        layout={sample.layout}
        startingId={copy.startingId}
        steps={sampleSteps}
      />
    </SampleCase>
  )
}

export function ProgressStepsPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.casesNote} title={copy.casesTitle}>
        {PROGRESS_STEPS_SAMPLES.map(showProgressStepsSample)}
      </SampleGroup>
    </SampleBoard>
  )
}
