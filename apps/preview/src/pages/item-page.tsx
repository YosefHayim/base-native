import copy from '@/copy/item.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { ItemPreview } from '@/pages/item-preview'

export function ItemPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/item"
      reference={{
        apiRows: copy.api,
        apiTitle: en.referenceApi,
        codeSample: copy.codeSample,
        codeTitle: en.referenceCode,
        installCommand: copy.installCommand,
        installTitle: en.referenceInstall,
        manualImport: copy.manualImport,
        manualLead: en.referenceManual,
      }}
      title={copy.title}
    >
      <ItemPreview />
    </ComponentPage>
  )
}
