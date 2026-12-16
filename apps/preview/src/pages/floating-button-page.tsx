import copy from '@/copy/floating-button.json'
import { ComponentPage } from '@/docs/component-page'
import { FloatingButtonPreview } from '@/pages/floating-button-preview'

export function FloatingButtonPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/floating-button"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <FloatingButtonPreview />
    </ComponentPage>
  )
}
