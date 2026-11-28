import copy from '@/copy/bubble.json'
import { ComponentPage } from '@/docs/component-page'
import { BubblePreview } from '@/pages/bubble-preview'

export function BubblePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/bubble"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <BubblePreview />
    </ComponentPage>
  )
}
