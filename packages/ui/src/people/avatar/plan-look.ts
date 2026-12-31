import type { ComponentType } from 'react'

import type { PlanState } from './plan'
import type { AvatarSize } from './size'

export const planPatterns = ['rays', 'lines', 'waves', 'marks'] as const

// Every look draws all four, so a plan is told without its color.
export type PlanPattern = (typeof planPatterns)[number]

export type PlanCorner = 'start' | 'end'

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

// One way to draw a paid plan. Each look lives in its own files, so an app only
// carries the look that it imports.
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
