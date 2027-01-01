import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { PlanComparison } from 'touchmade/plan-comparison'

import copy from '@/copy/plan-comparison.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

export function PlanComparisonShowcase() {
  const [planName, setPlanName] = useState(copy.startPlan)

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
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

const styles = StyleSheet.create({
  heading: {
    gap: 2,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
})
