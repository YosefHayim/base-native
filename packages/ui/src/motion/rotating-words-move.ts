import type { ReactNode } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

export interface WordLook {
  opacity: number
  shift: number
  drop: number
}

// Runs once, when it comes on the screen. Give it a new key to run it again.
export interface WordMoveProps {
  children: ReactNode
  from: WordLook
  to: WordLook
  milliseconds: number
  delay?: number
  style?: StyleProp<ViewStyle>
}

export const RESTING_LOOK: WordLook = { opacity: 1, shift: 0, drop: 0 }

// Fast at first and then a long soft landing. A phone and a browser read the
// same four numbers.
export const GLIDE = [0.22, 0.8, 0.24, 1] as const
