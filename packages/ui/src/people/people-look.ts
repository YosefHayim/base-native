import type { ComponentType } from 'react'

import type { DrawnPerson } from './people-description'

// One way to draw people. Each look lives in its own files, so an app only
// carries the look that it imports: createDesign({ people: cutPeople }).
export interface PeopleLook {
  name: string
  // Up to 28 points: closer to the face, and only what can still be seen.
  SmallAvatar: ComponentType<DrawnPersonProps>
  // Up to 120 points.
  Avatar: ComponentType<DrawnPersonProps>
  // Larger than that, with every detail.
  Portrait: ComponentType<DrawnPersonProps>
  // Breathes, looks around and talks. It has no background of its own.
  OnCall: ComponentType<PersonOnCallProps>
}

// Each drawing fills the room it gets. Whoever shows it cuts the circle and
// says the name.
export interface DrawnPersonProps {
  person: DrawnPerson
  blinks: boolean
}

export interface PersonOnCallProps {
  person: DrawnPerson
  isTalking: boolean
  // A large picture shows the shoulders, a small tile comes closer.
  frame: CallFrame
}

export type CallFrame = 'screen' | 'tile'

export type AvatarSize = 'md' | 'sm' | 'lg' | 'xl'

// One way to draw a paid plan. These are here and not beside the avatar, because
// every design knows them, and a button would bring the avatar into an app.
export interface PlanLook {
  name: string
  // Lies on the picture.
  Above: ComponentType<PlanDrawingProps>
  // Comes out from behind it.
  Behind?: ComponentType<PlanDrawingProps>
}

// Set once for the whole app: createDesign({ plans }).
export interface AppPlans {
  look?: PlanLook
  // All plans of the app, such as ['Plus', 'Pro']. Each gets its own drawing.
  names?: readonly string[]
  // For a plan that has a color of its own already, written like #6d4fe6.
  colors?: Readonly<Record<string, string>>
}

export interface PlanDrawingProps {
  pattern: PlanPattern
  state: PlanState
  // Written like #6d4fe6. Without it the look has a color for every pattern.
  color: string | undefined
  corner: PlanCorner
  // The plan, or the news about it on the person's own picture.
  label: string
  size: AvatarSize
  // The width of the picture.
  avatarSide: number
  // The gap between a drawing and the picture it lies on.
  haloWidth: number
}

// Every look draws all four, so a plan is told without its color.
export type PlanPattern = 'rays' | 'lines' | 'waves' | 'marks'

export type PlanState = 'active' | 'team' | 'trial' | 'paymentFailed' | 'ended'

export type PlanCorner = 'start' | 'end'
