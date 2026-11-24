import copy from '@/copy/bubble.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { BubblePreview } from '@/pages/bubble-preview'

export function BubblePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/bubble"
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
      <BubblePreview />
    </ComponentPage>
  )
}
