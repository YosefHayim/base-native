import copy from '@/copy/popover.json'
import { ComponentPage } from '@/docs/component-page'
import { PopoverPreview } from '@/pages/popover-preview'

export function PopoverPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/popover"
      title={copy.title}
    >
      <PopoverPreview />
    </ComponentPage>
  )
}
