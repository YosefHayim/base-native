import copy from '@/copy/featured-icon.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { FeaturedIconPreview } from '@/pages/featured-icon-preview'

export function FeaturedIconPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/featured-icon"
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
      <FeaturedIconPreview />
    </ComponentPage>
  )
}
