import type { ReactNode } from 'react'

import { type PhoneKind, PhoneStage } from '@/docs/stages/phone-stage'

// As high as the row it stands in, which is 500 pixels.
export const ROW_PHONE_WIDTH = 236
export const ROW_PHONE_HEIGHT = 499

interface RowPhoneProps {
  device: PhoneKind
  children: ReactNode
}

export function RowPhone({ device, children }: RowPhoneProps) {
  return (
    <PhoneStage device={device} width={ROW_PHONE_WIDTH}>
      {children}
    </PhoneStage>
  )
}
