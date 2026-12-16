import copy from '@/copy/hint.json'
import { ComponentPage } from '@/docs/component-page'
import { HintPreview } from '@/pages/hint-preview'

export function HintPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/hint"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <HintPreview />
    </ComponentPage>
  )
}
