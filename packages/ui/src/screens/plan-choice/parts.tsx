import type { StyleProp, ViewStyle } from 'react-native'

import { useOwnValue } from '../../hooks/use-own-value'
import type { PaywallPeriod } from '../paywall-dates'
import { type PaywallWords, usePaywallWords } from '../paywall-screen/words'

export interface PaywallPlan {
  id: string
  name: string
  // As the store gives it, with its currency.
  price: string
  period: PaywallPeriod
  line?: string
  trialDays?: number
  // Only when your app really sends a reminder this many days before paying.
  reminderDaysBefore?: number
}

export interface PlanChoiceProps {
  plans: readonly PaywallPlan[]
  // Leave it out and the list keeps the choice itself.
  chosenPlanId?: string | undefined
  defaultPlanId?: string | undefined
  onChoose?: ((planId: string) => void) | undefined
  disabled?: boolean
  // Puts each price and its period on one line.
  compact?: boolean
  words?: Partial<PaywallWords> | undefined
  style?: StyleProp<ViewStyle>
}

type PlanChoiceState = Pick<
  PlanChoiceProps,
  'plans' | 'chosenPlanId' | 'defaultPlanId' | 'onChoose' | 'words'
>

// The first plan counts as chosen until somebody chooses.
export function findChosenPlan(
  plans: readonly PaywallPlan[],
  chosenPlanId: string | undefined,
) {
  const chosenPlan = plans.find(function isChosen(plan) {
    return plan.id == chosenPlanId
  })

  return chosenPlan ?? plans[0]
}

export function usePlanChoice({
  plans,
  chosenPlanId,
  defaultPlanId,
  onChoose,
  words: passedWords,
}: PlanChoiceState) {
  const words = usePaywallWords(passedWords)
  const [shownPlanId, choosePlan] = useOwnValue<string | undefined, string>(
    chosenPlanId,
    defaultPlanId,
    onChoose,
  )

  return {
    chosenPlan: findChosenPlan(plans, shownPlanId),
    choosePlan,
    periodWords: {
      week: words.perWeek,
      month: words.perMonth,
      year: words.perYear,
    },
  }
}
