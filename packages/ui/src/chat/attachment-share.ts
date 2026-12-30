import { createContext } from 'react'

export type AttachmentStatus =
  'idle' | 'uploading' | 'processing' | 'error' | 'done'

export type AttachmentSize = 'md' | 'sm' | 'xs'

interface AttachmentShare {
  phase: AttachmentStatus
  size: AttachmentSize
}

// A View does not pass the phase or the size down to its text.
export const SharedAttachment = createContext<AttachmentShare>({
  phase: 'done',
  size: 'md',
})
