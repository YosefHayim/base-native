import copy from '@/copy/sheet.json'
import { ComponentPage } from '@/docs/component-page'
import { SheetPreview } from '@/pages/sheet-preview'

export function SheetPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/sheet"
      title={copy.title}
    >
      <SheetPreview />
    </ComponentPage>
  )
}
