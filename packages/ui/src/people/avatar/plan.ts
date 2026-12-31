import type { AvatarSize } from './size'
import type { AvatarWords } from './words'

export type PlanForm = 'mark' | 'ring' | 'label'

export type PlanState = 'active' | 'team' | 'trial' | 'paymentFailed' | 'ended'

interface WrittenPlan {
  plan: string | undefined
  planState: PlanState
  ownPicture: boolean
  isInGroup: boolean
}

interface ShownPlan {
  name: string
  state: PlanState
}

// Other people see that somebody has a plan, or nothing. What is wrong with it
// and who pays for it is only for the person themselves.
export function findShownPlan({
  plan,
  planState,
  ownPicture,
  isInGroup,
}: WrittenPlan): ShownPlan | undefined {
  // The next picture of a group would cover the mark.
  if (plan == null || plan == '' || isInGroup) {
    return undefined
  }

  if (ownPicture) {
    return { name: plan, state: planState }
  }

  if (planState == 'active' || planState == 'team') {
    return { name: plan, state: 'active' }
  }

  return undefined
}

export function sayPlan({ name, state }: ShownPlan, words: AvatarWords) {
  switch (state) {
    case 'active':
      return name

    case 'team':
      return words.planFromTeam(name)

    case 'trial':
      return words.planOnTrial(name)

    case 'paymentFailed':
      return words.planNotPaid(name)

    case 'ended':
      return words.planEnded(name)
  }
}

// The person knows their own plan, so its label tells them the news instead.
export function writePlanLabel({ name, state }: ShownPlan, words: AvatarWords) {
  switch (state) {
    case 'active':
    case 'team':
      return name

    case 'trial':
      return words.trial

    case 'paymentFailed':
      return words.unpaid

    case 'ended':
      return words.ended
  }
}

// No word can be read on the smallest picture.
export function pickPlanForm(form: PlanForm, size: AvatarSize): PlanForm {
  if (form == 'label' && size == 'sm') {
    return 'mark'
  }

  return form
}
