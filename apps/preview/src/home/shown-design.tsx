import type { AppDesign } from 'base-native/design'
import { DesignProvider } from 'base-native/design-provider'
import type { ReactNode } from 'react'

interface ShownDesignProps {
  design: AppDesign
  children: ReactNode
}

// The components inside wear the design from the design bar. The words and the
// menu of the page stay outside and keep the look of the docs.
export function ShownDesign({ design, children }: ShownDesignProps) {
  return <DesignProvider design={design}>{children}</DesignProvider>
}
