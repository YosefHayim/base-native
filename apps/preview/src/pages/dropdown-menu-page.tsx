import copy from '@/copy/dropdown-menu.json'
import { ComponentPage } from '@/docs/component-page'
import { DropdownMenuPreview } from '@/pages/dropdown-menu-preview'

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
