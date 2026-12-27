import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { PlanComparison } from 'base-native/plan-comparison'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/plan-comparison.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function PlanComparisonShowcase() {
  const [planName, setPlanName] = useState(copy.startPlan)

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseLine}</Text>
      </View>

      <PlanComparison
        entrance="none"
        features={copy.features}
        label={copy.showcaseLabel}
        onValueChange={setPlanName}
        plans={copy.plans}
        value={planName}
      />

      <Button entrance="none" label={`${copy.showcaseContinue} ${planName}`} />
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  heading: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
})
