import type { ReactNode } from 'react'
import type { AppDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'

interface ShownDesignProps {
  design: AppDesign
  children: ReactNode
}

// The components inside wear the design from the design bar. The words and the
// menu of the page stay outside and keep the look of the docs.
export function ShownDesign({ design, children }: ShownDesignProps) {
  return <DesignProvider design={design}>{children}</DesignProvider>
}
