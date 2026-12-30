import type { ComponentProps } from 'react'
import type { QrCode } from 'touchmade/qr-code'

import type { AssistantListProps } from '@/docs/assistants/assistant-list'
import { createLateParts } from '@/docs/window/late-parts'
import type { ComponentSearchProps } from './component-search'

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
    const { AssistantList } = await import('@/docs/assistants/assistant-list')

    return AssistantList
  },
)

export const componentSearches = createLateParts<
  'search',
  ComponentSearchProps
>(async function loadSearch() {
  const { ComponentSearch } = await import('./component-search')

  return ComponentSearch
})
