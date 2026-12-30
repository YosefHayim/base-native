import { StyleSheet, View } from 'react-native'

import { prepareStyles, useStyles } from '../design/touchmade'
import { PaywallPlanChoice } from './paywall-plan-choice'
import { type PlanChoiceProps, usePlanChoice } from './plan-choice-parts'

export type { PaywallPlan } from './plan-choice-parts'

// The plans, one of them chosen. One plan alone is in paywall-plan-choice.
export function PlanChoice({
  plans,
  disabled = false,
  compact = false,
  style,
  ...choice
}: PlanChoiceProps) {
  const styles = useStyles(createStyles)
  const { chosenPlan, choosePlan, periodWords } = usePlanChoice({
    plans,
    ...choice,
  })

  if (plans.length == 0) {
    return null
  }

  return (
    <View
      accessibilityRole="radiogroup"
      style={[styles.plans, compact && styles.shortPlans, style]}
    >
      {plans.map(function showPlan(plan) {
        return (
          <PaywallPlanChoice
            disabled={disabled}
            isChosen={plan == chosenPlan}
            isShortPhone={compact}
            key={plan.id}
            line={plan.line}
            name={plan.name}
            period={periodWords[plan.period]}
            price={plan.price}
            onChoose={function chooseThisPlan() {
              choosePlan(plan.id)
            }}
          />
        )
      })}
    </View>
  )
}

function createStyles() {
  const styles = StyleSheet.create({
    plans: {
      gap: 10,
    },
    shortPlans: {
      gap: 8,
    },
  })

  return styles
}

prepareStyles(createStyles)
