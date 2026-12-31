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

// Whose payment failed, whose plan ended and whose team pays is private. The
// person sees it on their own picture, and others see a running plan or nothing.
export function findShownPlan({
  plan,
  planState,
  ownPicture,
  isInGroup,
}: WrittenPlan): ShownPlan | undefined {
  if (plan == null || plan == '') {
    return undefined
  }

  // Pictures of a group overlap, so the one beside it would cover the mark.
  if (isInGroup) {
    return undefined
  }

  if (ownPicture) {
    return { name: plan, state: planState }
  }

  // Others don't learn that a team pays: they see it as any running plan.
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
