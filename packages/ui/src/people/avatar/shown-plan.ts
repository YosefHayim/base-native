import { createContext, useContext } from 'react'

import { useDesign } from '../../design/design-provider'
import { useWords } from '../../hooks/use-words'
import {
  findShownPlan,
  type PlanForm,
  type PlanState,
  pickPlanForm,
  sayPlan,
  writePlanLabel,
} from './plan'
import { type PlanShape, planDrawings } from './plan-shapes'
import type { AvatarSize } from './size'
import { englishAvatarWords } from './words'

type PlanCorner = 'start' | 'end'

export interface AvatarPlanSettings {
  // The plan the person pays for, such as "Pro". A screen reader says it after
  // the name. Leave it out while the app doesn't know it yet.
  plan?: string | undefined
  planForm?: PlanForm
  planShape?: PlanShape
  // Written like #6d4fe6, in place of the color of the shape.
  planColor?: string | undefined
  planState?: PlanState
  // The upper corner it lies in. Choose the start when an unread number has the
  // end.
  planCorner?: PlanCorner
  // The picture of the person who looks at it. Only they see a trial, a failed
  // payment and an ended plan.
  ownPicture?: boolean
}

export interface ShownPlanLook {
  shape: PlanShape
  form: PlanForm
  state: PlanState
  color: string
  corner: PlanCorner
  labelText: string
  spokenPlan: string
}

// The next picture of a group would cover the mark, so a group shows none.
export const SharedIsInGroup = createContext(false)

export function useShownPlan(
  {
    plan,
    planForm = 'mark',
    planShape = 'gem',
    planColor,
    planState = 'active',
    planCorner = 'end',
    ownPicture = false,
  }: AvatarPlanSettings,
  avatarSize: AvatarSize,
): ShownPlanLook | undefined {
  const design = useDesign()
  const words = useWords('avatar', englishAvatarWords)
  const isInGroup = useContext(SharedIsInGroup)

  const shownPlan = findShownPlan({ plan, planState, ownPicture, isInGroup })

  if (shownPlan == null) {
    return undefined
  }

  let color = planColor ?? planDrawings[planShape].color

  if (shownPlan.state == 'paymentFailed') {
    color = design.destructive
  }

  if (shownPlan.state == 'ended') {
    color = design.mutedForeground
  }

  return {
    shape: planShape,
    form: pickPlanForm(planForm, avatarSize),
    state: shownPlan.state,
    color,
    corner: planCorner,
    labelText: writePlanLabel(shownPlan, words),
    spokenPlan: sayPlan(shownPlan, words),
  }
}
