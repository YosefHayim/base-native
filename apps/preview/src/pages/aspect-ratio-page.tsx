import copy from '@/copy/aspect-ratio.json'
import { ComponentPage } from '@/docs/component-page'
import { AspectRatioPreview } from '@/pages/aspect-ratio-preview'

export function AspectRatioPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/aspect-ratio"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <AspectRatioPreview />
    </ComponentPage>
  )
}
