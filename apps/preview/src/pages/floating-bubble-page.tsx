import copy from '@/copy/floating-bubble.json'
import { ComponentPage } from '@/docs/component-page'
import { FloatingBubblePreview } from '@/pages/floating-bubble-preview'
import { FloatingBubbleShowcase } from '@/pages/floating-bubble-showcase'

export function FloatingBubblePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/floating-bubble"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FloatingBubbleShowcase />}
      title={copy.title}
    >
      <FloatingBubblePreview />
    </ComponentPage>
  )
}
