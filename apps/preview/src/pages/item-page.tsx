import copy from '@/copy/item.json'
import { ComponentPage } from '@/docs/component-page'
import { ItemPreview } from '@/pages/item-preview'

export function ItemPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/item"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <ItemPreview />
    </ComponentPage>
  )
}
