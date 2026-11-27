import copy from '@/copy/brand-icon.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { BrandIconPreview } from '@/pages/brand-icon-preview'

export function BrandIconPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/brand-icon"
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
      <BrandIconPreview />
    </ComponentPage>
  )
}
