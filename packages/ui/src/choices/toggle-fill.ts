import { createContext } from 'react'

interface SharedToggleFill {
  isTravelling: boolean
  onPressIn: () => void
  onPressOut: () => void
}

// A group lends its toggles one fill. While it travels, theirs are hidden.
export const SharedToggleFillContext = createContext<SharedToggleFill | null>(
  null,
)
