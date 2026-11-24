import copy from '@/copy/toggle.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { TogglePreview } from '@/pages/toggle-preview'

export function TogglePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/toggle"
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
      <TogglePreview />
    </ComponentPage>
  )
}
