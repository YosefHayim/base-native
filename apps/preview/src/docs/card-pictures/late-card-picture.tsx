import type { ReactNode } from 'react'

interface LateCardPictureProps {
  // The room it takes until it is drawn, so nothing below moves.
  height?: number
  children: ReactNode
}

// Only the website waits, see late-card-picture.web.tsx.
export function LateCardPicture({ children }: LateCardPictureProps) {
  return children
}
