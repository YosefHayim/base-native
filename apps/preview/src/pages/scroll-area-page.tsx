import copy from '@/copy/scroll-area.json'
import { ComponentPage } from '@/docs/component-page'
import { ScrollAreaPreview } from '@/pages/scroll-area-preview'

export function ScrollAreaPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/scroll-area"
      title={copy.title}
    >
      <ScrollAreaPreview />
    </ComponentPage>
  )
}
