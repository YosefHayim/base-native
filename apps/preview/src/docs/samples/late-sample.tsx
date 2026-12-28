import type { ReactNode } from 'react'

interface LateSampleProps {
  // The room it takes until it is drawn, so nothing below moves.
  height?: number
  children: ReactNode
}

// Only the website waits, see late-sample.web.tsx.
export function LateSample({ children }: LateSampleProps) {
  return children
}
