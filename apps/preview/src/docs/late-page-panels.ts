import type { ComponentProps } from 'react'
import type { QrCode } from 'touchmade/qr-code'

import type { AssistantListProps } from './assistants/assistant-list'
import { createLateParts } from './late-parts'

type QrCodeProps = ComponentProps<typeof QrCode>

// What the two buttons beside the title open.
export const phoneCodes = createLateParts<'code', QrCodeProps>(
  async function loadCode() {
    const code = await import('touchmade/qr-code')

    return code.QrCode
  },
)

export const assistantLists = createLateParts<'list', AssistantListProps>(
  async function loadList() {
    const { AssistantList } = await import('./assistants/assistant-list')

    return AssistantList
  },
)
