import {
  type ProgressStep,
  ProgressSteps,
  type ProgressStepsLayout,
} from 'base-native/progress-steps'
import { StyleSheet } from 'react-native'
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
        currentLead={copy.currentLead}
        entrance="none"
        layout={sample.layout}
        defaultValue={copy.startingId}
        steps={sampleSteps}
        style={pickColumnWidth(sample.layout)}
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

// A column as wide as its words sits in the middle of the box.
function pickColumnWidth(layout: ProgressStepsLayout) {
  if (layout == 'vertical') {
    return looks.columnWithNotes
  }

  if (layout == 'verticalMinimal') {
    return looks.columnOfTitles
  }

  return null
}

const looks = StyleSheet.create({
  columnWithNotes: {
    width: 300,
  },
  columnOfTitles: {
    width: 160,
  },
})
