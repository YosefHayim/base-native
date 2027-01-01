import type { ReactNode } from 'react'

export interface PageSection {
  id: string
  title: string
}

export interface SectionBarProps {
  title: string
  sections: readonly PageSection[]
  // Quiet words at the end of the bar.
  children: ReactNode
}

// Links inside one long page are a web pattern. The native gallery has none.
export function SectionBar(_props: SectionBarProps) {
  return null
}
