import type { ReactNode } from 'react'

import type { FileFacts } from './file-rules'

export interface FileDropProps {
  // Over the screen while a file hangs above it.
  hint: string
  onFiles: (files: readonly FileFacts[]) => void
  children: ReactNode
}

// Nobody drags a file onto a phone.
export function FileDrop({ children }: FileDropProps) {
  return children
}
