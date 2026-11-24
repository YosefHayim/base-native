import { ComponentPage } from '@/docs/component-page'
import { TooltipPreview } from '@/pages/tooltip-preview'

import copy from '@/copy/tooltip.json'

export function TooltipPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/tooltip"
      title={copy.title}
    >
      <TooltipPreview />
    </ComponentPage>
  )
}
