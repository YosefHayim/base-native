import copy from '@/copy/undo-button.json'
import { ComponentPage } from '@/docs/component-page'
import { UndoButtonPreview } from '@/pages/undo-button-preview'
import { UndoButtonShowcase } from '@/pages/undo-button-showcase'

export function UndoButtonPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/undo-button"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<UndoButtonShowcase />}
      title={copy.title}
    >
      <UndoButtonPreview />
    </ComponentPage>
  )
}
