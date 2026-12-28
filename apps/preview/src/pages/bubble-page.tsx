import copy from '@/copy/bubble.json'
import { ComponentPage } from '@/docs/component-page'
import { bubblePlayground } from '@/docs/playgrounds/bubble'
import { BubblePreview } from '@/pages/bubble-preview'
import { BubbleShowcase } from '@/pages/bubble-showcase'

export function BubblePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={bubblePlayground}
      previewPath="/preview/bubble"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<BubbleShowcase />}
      title={copy.title}
    >
      <BubblePreview />
    </ComponentPage>
  )
}
