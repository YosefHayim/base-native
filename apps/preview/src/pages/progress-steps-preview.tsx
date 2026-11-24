import {
  ProgressSteps,
  type ProgressStep,
  type ProgressStepsLayout,
} from 'base-native/progress-steps'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/progress-steps.json'

const sampleSteps: readonly ProgressStep[] = copy.steps

const looks = StyleSheet.create({
  stack: {
    alignItems: 'flex-start',
    gap: theme.dialogGap,
  },
  sample: {
    alignItems: 'flex-start',
    gap: theme.captionGap,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})

interface ProgressStepsSample {
  caption: string
  layout: ProgressStepsLayout
}

const progressStepsSamples: readonly ProgressStepsSample[] = [
  { caption: copy.horizontal, layout: 'horizontal' },
  { caption: copy.horizontalIcons, layout: 'horizontalIcons' },
  { caption: copy.vertical, layout: 'vertical' },
  { caption: copy.verticalMinimal, layout: 'verticalMinimal' },
]

function showProgressStepsSample(sample: ProgressStepsSample) {
  return (
    <View key={sample.layout} style={looks.sample}>
      <Text style={looks.caption}>{sample.caption}</Text>
      <ProgressSteps
        completeMark={copy.completeMark}
        currentLead={copy.currentLead}
        layout={sample.layout}
        startingId={copy.startingId}
        steps={sampleSteps}
      />
    </View>
  )
}

export function ProgressStepsPreview() {
  return (
    <View style={looks.stack}>
      {progressStepsSamples.map(showProgressStepsSample)}
    </View>
  )
}
