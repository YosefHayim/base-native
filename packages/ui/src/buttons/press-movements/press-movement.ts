import { type ComponentType, createContext, type ReactNode } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'
import type { ButtonTouch } from '../button/touch'

// What a button tells its movement. A movement is one component in one file: it
// draws the plate, puts the icon and the label on it, and moves them. The button
// never knows which movement it has, so a new one changes nothing in it.
export interface PressMovementProps {
  // The icon and the label.
  children: ReactNode
  plate: ButtonPlate
  isPressed: boolean
  isDisabled: boolean
  // The whole button is faded, so anything under its plate would show through.
  isSeeThrough: boolean
  // Where the finger is. Null for a press from the keyboard.
  touch: ButtonTouch | null
  nudge: ButtonNudge
}

export type PressMovement = ComponentType<PressMovementProps>

// Whether the color has left the plate of a button that turns off. A movement
// that takes its time for it says so around its children, so the words change
// their color together with the plate. Null is a plate that changes at once.
export const SharedIsPlateDrained = createContext<boolean | null>(null)

export interface ButtonPlate {
  // Ready to use on a view: its size, its corners and its color at rest.
  look: StyleProp<ViewStyle>
  pressedLook: StyleProp<ViewStyle>
  disabledLook: StyleProp<ViewStyle>
  // The same in numbers and colors, for a movement that draws the plate itself.
  height: number
  paddingHorizontal: number
  // Only an icon size has a width of its own.
  width?: number
  corner: number
  color: string
  pressedColor: string
  disabledColor: string
  // Null when the plate has no line around it.
  borderColor: string | null
  labelColor: string
  // False for ghost and link, which show only their words at rest.
  hasPlate: boolean
}

// One short push from outside. A higher number is a new push. "refusal" is a
// press on a disabled button, and the drops are a toast that leaves it and
// comes back. A movement may leave them out.
export interface ButtonNudge {
  number: number
  kind: 'refusal' | 'drop-out' | 'drop-in'
}
