import type { ReactNode } from 'react'

interface StickyBoxProps {
  place: 'side' | 'top' | 'phone'
  children: ReactNode
}

export function StickyBox({ children }: StickyBoxProps) {
  return children
}
