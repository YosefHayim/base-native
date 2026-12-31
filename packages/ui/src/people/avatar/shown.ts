import { createContext } from 'react'

import type { DrawnPerson } from '../people-description'
import type { PeopleLook } from '../people-look'
import type { Presence } from '../presence-mark'
import type { AvatarDrawingFamily } from './drawing'
import type { ShownPlanLook } from './shown-plan'

interface AvatarShown {
  name: string | undefined
  drawing: AvatarDrawingFamily
  person: Partial<DrawnPerson> | undefined
  people: PeopleLook | undefined
  blinks: boolean
  presence: Presence | undefined
  // What the mark says by itself, when there is no name to say it after.
  markLabel: string | undefined
  // Only when this person has one and the one who looks may see it.
  shownPlan: ShownPlanLook | undefined
}

export const SharedAvatarShown = createContext<AvatarShown>({
  name: undefined,
  drawing: 'people',
  person: undefined,
  people: undefined,
  blinks: true,
  presence: undefined,
  markLabel: undefined,
  shownPlan: undefined,
})
