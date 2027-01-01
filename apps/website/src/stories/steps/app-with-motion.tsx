import type { ReactNode } from 'react'
import { createDesign, type SelectionMotion } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'

interface AppWithMotionProps {
  children: ReactNode
  selection: SelectionMotion
}

const designs = {
  liquid: createDesign({ motion: { selection: 'liquid' } }),
  classic: createDesign({ motion: { selection: 'classic' } }),
}

export function AppWithMotion({ children, selection }: AppWithMotionProps) {
  return <DesignProvider design={designs[selection]}>{children}</DesignProvider>
}
