import copy from '@/copy/utility-buttons.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { UtilityButtonsPreview } from '@/pages/utility-buttons-preview'

export function UtilityButtonsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/utility-buttons"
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
      <UtilityButtonsPreview />
    </ComponentPage>
  )
}
