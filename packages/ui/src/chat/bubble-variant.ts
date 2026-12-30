import { createContext } from 'react'

export type BubbleVariant =
  | 'primary'
  | 'secondary'
  | 'muted'
  | 'tinted'
  | 'outline'
  | 'ghost'
  | 'destructive'

// A View does not pass color down to its text.
export const SharedBubbleVariant = createContext<BubbleVariant>('primary')
