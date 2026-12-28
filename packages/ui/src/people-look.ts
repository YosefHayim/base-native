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
