import copy from '@/copy/split-button.json'
import { ComponentPage } from '@/docs/component-page'
import { SplitButtonPreview } from '@/pages/split-button-preview'
import { SplitButtonShowcase } from '@/pages/split-button-showcase'

export function SplitButtonPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/split-button"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SplitButtonShowcase />}
      title={copy.title}
    >
      <SplitButtonPreview />
    </ComponentPage>
  )
}
