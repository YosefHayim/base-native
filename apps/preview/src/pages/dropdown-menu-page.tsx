import { ComponentPage } from '@/docs/component-page'
import { DropdownMenuPreview } from '@/pages/dropdown-menu-preview'

import copy from '@/copy/dropdown-menu.json'

export function DropdownMenuPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/dropdown-menu"
      title={copy.title}
    >
      <DropdownMenuPreview />
    </ComponentPage>
  )
}
