import { StyleSheet } from 'react-native'
import {
  type ProgressStep,
  ProgressSteps,
  type ProgressStepsLayout,
} from 'touchmade/progress-steps'
import copy from '@/copy/progress-steps.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const sampleSteps: readonly ProgressStep[] = copy.steps

interface ProgressStepsExample {
  api: string
  layout: ProgressStepsLayout
  name: string
}

const PROGRESS_STEPS_EXAMPLES: readonly ProgressStepsExample[] = [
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

function showProgressStepsExample(example: ProgressStepsExample) {
  return (
    <ExampleCase
      key={example.layout}
      api={example.api}
      name={example.name}
      span="full"
    >
      <ProgressSteps
        currentLead={copy.currentLead}
        entrance="none"
        layout={example.layout}
        defaultValue={copy.startingId}
        steps={sampleSteps}
        style={pickColumnWidth(example.layout)}
      />
    </ExampleCase>
  )
}

export function ProgressStepsExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.casesNote} title={copy.casesTitle}>
        {PROGRESS_STEPS_EXAMPLES.map(showProgressStepsExample)}
      </ExampleGroup>
    </ExampleBoard>
  )
}

// A column as wide as its words sits in the middle of the box.
function pickColumnWidth(layout: ProgressStepsLayout) {
  if (layout == 'vertical') {
    return styles.columnWithNotes
  }

  if (layout == 'verticalMinimal') {
    return styles.columnOfTitles
  }

  return null
}

const styles = StyleSheet.create({
  columnWithNotes: {
    width: 300,
  },
  columnOfTitles: {
    width: 160,
  },
})
