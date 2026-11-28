import copy from '@/copy/utility-buttons.json'
import { ComponentPage } from '@/docs/component-page'
import { UtilityButtonsPreview } from '@/pages/utility-buttons-preview'

export function UtilityButtonsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/utility-buttons"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <UtilityButtonsPreview />
    </ComponentPage>
  )
}
