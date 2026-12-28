import type { ReactNode } from 'react'

interface ThemeScenePagesProps {
  children: ReactNode
}

// A browser has a picture of both pages by itself.
export function ThemeScenePages({ children }: ThemeScenePagesProps) {
  return children
}
