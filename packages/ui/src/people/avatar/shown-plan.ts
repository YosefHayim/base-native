import { createContext, useContext } from 'react'

import { useDesign } from '../../design/design-provider'
import { useWords } from '../../hooks/use-words'
import type {
  AppPlans,
  PlanCorner,
  PlanLook,
  PlanPattern,
  PlanState,
} from '../people-look'
import { findShownPlan, sayPlan, writePlanLabel } from './plan'
import { englishAvatarWords } from './words'

export const planPatterns: readonly PlanPattern[] = [
  'rays',
  'lines',
  'waves',
  'marks',
]

export interface AvatarPlanSettings {
  // The plan the person pays for, such as "Pro". A screen reader says it after
  // the name. Leave it out while the app doesn't know it yet.
  plan?: string | undefined
  planState?: PlanState
  // The picture of the person who looks at it. Only they see a trial, a failed
  // payment and an ended plan.
  ownPicture?: boolean
  // The upper corner it lies in. Choose the start when an unread number has the
  // end.
  planCorner?: PlanCorner
  // Another look than createDesign({ plans }).
  planLook?: PlanLook | undefined
}

export interface ShownPlanLook {
  // Undefined when neither the avatar nor the design names one.
  look: PlanLook | undefined
  pattern: PlanPattern
  state: PlanState
  color: string | undefined
  corner: PlanCorner
  label: string
  spokenPlan: string
}

// The next picture of a group would cover the mark, so a group shows none.
export const SharedIsInGroup = createContext(false)

export function useShownPlan({
  plan,
  planState = 'active',
  ownPicture = false,
  planCorner = 'end',
  planLook,
}: AvatarPlanSettings): ShownPlanLook | undefined {
  const { plans } = useDesign()
  const words = useWords('avatar', englishAvatarWords)
  const isInGroup = useContext(SharedIsInGroup)

  const shownPlan = findShownPlan({ plan, planState, ownPicture, isInGroup })

  if (shownPlan == null) {
    return undefined
  }

  return {
    look: planLook ?? plans.look,
    pattern: pickPlanPattern(shownPlan.name, plans),
    state: shownPlan.state,
    color: plans.colors?.[shownPlan.name],
    corner: planCorner,
    label: writePlanLabel(shownPlan, words),
    spokenPlan: sayPlan(shownPlan, words),
  }
}

// The place of a plan in the app's list decides, so no avatar has to say it.
// After the last drawing they start again.
export function pickPlanPattern(
  plan: string,
  { names = [] }: AppPlans,
): PlanPattern {
  // An app with one plan writes no list, and gets the first drawing.
  if (names.includes(plan) == false) {
    return 'rays'
  }

  const placeInList = names.indexOf(plan)

  return planPatterns[placeInList % planPatterns.length] ?? 'rays'
}
