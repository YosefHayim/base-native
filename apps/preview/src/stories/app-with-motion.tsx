import { createDesign, type SelectionMotion } from 'base-native/design'
import { DesignProvider } from 'base-native/design-provider'
import type { ReactNode } from 'react'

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
