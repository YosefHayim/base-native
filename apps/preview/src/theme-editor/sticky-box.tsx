import type { ReactNode } from 'react'

interface StickyBoxProps {
  place: 'side' | 'top'
  children: ReactNode
}

export function StickyBox({ children }: StickyBoxProps) {
  return children
}
