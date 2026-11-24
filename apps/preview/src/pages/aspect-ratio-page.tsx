import copy from '@/copy/aspect-ratio.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { AspectRatioPreview } from '@/pages/aspect-ratio-preview'

export function AspectRatioPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/aspect-ratio"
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
      <AspectRatioPreview />
    </ComponentPage>
  )
}
