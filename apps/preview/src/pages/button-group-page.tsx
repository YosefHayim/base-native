import copy from '@/copy/button-group.json'
import { ComponentPage } from '@/docs/component-page'
import { ButtonGroupPreview } from '@/pages/button-group-preview'

export function ButtonGroupPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/button-group"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <ButtonGroupPreview />
    </ComponentPage>
  )
}
